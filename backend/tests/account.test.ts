import jwt from 'jsonwebtoken';
import { describe, expect, it } from 'vitest';
import { LoginAttempt, RefreshToken, User, userOwnedModels, Vocabulary } from '../src/models/index.js';
import { call, expectError, newUser, PASSWORD } from './helpers.js';

const login = (email: string, password = PASSWORD) =>
  call('post', '/auth/login', undefined, { email, password });
const refresh = (refreshToken: string) => call('post', '/auth/refresh', undefined, { refreshToken });

describe('đăng ký', () => {
  it('TC-01 tạo tài khoản, trả token, luôn là quyền user', async () => {
    const response = await call('post', '/auth/register', undefined, {
      email: ' Moi@Example.com ',
      password: PASSWORD,
      role: 'admin',
    });
    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({ email: 'moi@example.com', role: 'user', displayName: 'moi' });
    expect((await call('get', '/me', response.body.accessToken)).status).toBe(200);
  });

  it('TC-02 email đã dùng, kể cả khác hoa thường và gửi cùng lúc', async () => {
    const { email } = await newUser();
    const body = { email: email.toUpperCase(), password: PASSWORD };
    expectError(await call('post', '/auth/register', undefined, body), 409, 'EMAIL_EXISTS');
    const race = { email: 'race@example.com', password: PASSWORD };
    const responses = await Promise.all([1, 2, 3].map(() => call('post', '/auth/register', undefined, race)));
    expect(responses.map((r) => r.status).sort()).toEqual([201, 409, 409]);
  });

  it('TC-03 mật khẩu yếu, email sai định dạng', async () => {
    for (const password of ['Ab1', 'abcdefgh', '12345678']) {
      const response = await call('post', '/auth/register', undefined, { email: 'x@example.com', password });
      expectError(response, 400, 'VALIDATION_ERROR');
      expect(response.body.error.details.fields[0].path).toBe('password');
    }
    const response = await call('post', '/auth/register', undefined, { email: 'abc@', password: PASSWORD });
    expect(response.body.error.details.fields[0].path).toBe('email');
  });
});

describe('đăng nhập', () => {
  it('TC-04, TC-05', async () => {
    const { email } = await newUser();
    expect((await login(email)).status).toBe(200);
    expectError(await login(email, 'sai'), 401, 'INVALID_CREDENTIALS');
    expectError(await login('khongco@example.com'), 401, 'INVALID_CREDENTIALS');
  });

  it('TC-06 sai 5 lần thì khóa 5 phút, hết khóa thì đếm lại từ đầu', async () => {
    const { email } = await newUser();
    for (let i = 0; i < 4; i++) expectError(await login(email, 'sai'), 401, 'INVALID_CREDENTIALS');
    const fifth = await login(email, 'sai');
    expectError(fifth, 429, 'ACCOUNT_LOCKED');
    expect(fifth.body.error.details.retryAfterSec).toBe(300);
    const locked = await login(email); // đúng mật khẩu cũng không vào được
    expectError(locked, 429, 'ACCOUNT_LOCKED');
    expect(locked.body.error.details.retryAfterSec).toBeGreaterThan(290);

    await LoginAttempt.updateOne({ email }, { lockUntil: new Date(Date.now() - 1) });
    expectError(await login(email, 'sai'), 401, 'INVALID_CREDENTIALS');
    expect((await login(email)).status).toBe(200);
    expect(await LoginAttempt.countDocuments({ email })).toBe(0);
  });

  it('gửi song song cũng không thử được quá 5 mật khẩu; email không tồn tại bị khóa giống hệt', async () => {
    const responses = await Promise.all(Array.from({ length: 12 }, () => login('ma@example.com', 'sai')));
    const codes = responses.map((r) => r.body.error.code as string);
    expect(codes.filter((code) => code === 'INVALID_CREDENTIALS')).toHaveLength(4);
    expect(codes.filter((code) => code === 'ACCOUNT_LOCKED')).toHaveLength(8);
  });

  it('tài khoản bị quản trị viên khóa', async () => {
    const user = await newUser();
    await User.updateOne({ email: user.email }, { status: 'locked' });
    expectError(await login(user.email), 403, 'ACCOUNT_DISABLED');
    expectError(await user.get('/me'), 403, 'ACCOUNT_DISABLED');
    expectError(await refresh(user.refreshToken), 403, 'ACCOUNT_DISABLED');
  });
});

describe('phiên', () => {
  it('làm mới token: không gia hạn, dùng lại được trong 60 giây, sau đó hủy cả phiên', async () => {
    const user = await newUser();
    const first = await refresh(user.refreshToken);
    expect(first.status).toBe(200);
    const again = await refresh(user.refreshToken);
    expect(again.status).toBe(200);
    expect(again.body.refreshTokenExpiresAt).toBe(first.body.refreshTokenExpiresAt);

    await RefreshToken.updateMany({ usedAt: { $ne: null } }, { usedAt: new Date(Date.now() - 61_000) });
    expectError(await refresh(user.refreshToken), 401, 'SESSION_EXPIRED');
    expectError(await refresh(first.body.refreshToken), 401, 'SESSION_EXPIRED');
  });

  it('đăng xuất đúng lúc đang làm mới token thì phiên không sống lại', async () => {
    for (let i = 0; i < 10; i++) {
      const user = await newUser();
      const [rotated] = await Promise.all([
        refresh(user.refreshToken),
        call('post', '/auth/logout', undefined, { refreshToken: user.refreshToken }),
      ]);
      expect(await RefreshToken.countDocuments({ userId: user.id })).toBe(0);
      if (rotated.status === 200) {
        expectError(await call('get', '/me', rotated.body.accessToken), 401, 'SESSION_EXPIRED');
      }
    }
  });

  it('refresh token hết hạn mà TTL chưa kịp xóa', async () => {
    const user = await newUser();
    await RefreshToken.updateOne({ userId: user.id }, { expiresAt: new Date(Date.now() - 1) });
    expectError(await refresh(user.refreshToken), 401, 'SESSION_EXPIRED');
  });

  it('phân biệt token hết hạn với token sai', async () => {
    const user = await newUser();
    const { sid } = jwt.decode(user.token) as { sid: string };
    const expired = jwt.sign({ sid }, process.env.JWT_SECRET!, { subject: user.id, expiresIn: -1 });
    expectError(await call('get', '/me', expired), 401, 'TOKEN_EXPIRED');
    expectError(await call('get', '/me', 'linh-tinh'), 401, 'SESSION_EXPIRED');
    expectError(await call('get', '/me'), 401, 'SESSION_EXPIRED');
    const forged = jwt.sign({ sid }, 'khoa-khac', { subject: user.id });
    expectError(await call('get', '/me', forged), 401, 'SESSION_EXPIRED');
  });

  it('đăng xuất hủy phiên ngay, không ảnh hưởng máy khác', async () => {
    const user = await newUser();
    const other = (await login(user.email)).body;
    await call('post', '/auth/logout', undefined, { refreshToken: user.refreshToken });
    expectError(await user.get('/me'), 401, 'SESSION_EXPIRED');
    expectError(await refresh(user.refreshToken), 401, 'SESSION_EXPIRED');
    expect((await call('get', '/me', other.accessToken)).status).toBe(200);
  });
});

describe('hồ sơ', () => {
  it('TC-27 mục tiêu điểm từ 10 đến 990 và là bội số của 5', async () => {
    const user = await newUser();
    for (const targetScore of [1200, 703, 5, 0, -10, 12.5]) {
      expectError(await user.patch('/me', { targetScore }), 400, 'VALIDATION_ERROR');
    }
    for (const targetScore of [10, 990, null]) {
      expect((await user.patch('/me', { targetScore })).body.targetScore).toBe(targetScore);
    }
  });

  it('sửa một phần không đụng tới phần khác, không tự nâng quyền được', async () => {
    const user = await newUser();
    await user.patch('/me', { displayName: 'An', targetDate: '2027-03-01' });
    await user.patch('/me/settings', { theme: 'dark' });
    await user.patch('/me', { role: 'admin', totalXp: 999 });
    expect((await user.get('/me')).body).toMatchObject({
      displayName: 'An',
      targetDate: '2027-03-01',
      role: 'user',
      totalXp: 0,
      settings: { theme: 'dark', fontSize: 'medium', remindTime: '20:00' },
    });
    expectError(await user.patch('/me/settings', { remindTime: '25:00' }), 400, 'VALIDATION_ERROR');
  });

  it('TC-32 đổi mật khẩu: sai mật khẩu cũ thì báo lỗi; đúng thì hủy phiên khác', async () => {
    const user = await newUser();
    const other = (await login(user.email)).body;
    const change = (oldPassword: string) =>
      user.post('/me/change-password', { oldPassword, newPassword: 'Moi12345' });
    expectError(await change('sai'), 400, 'WRONG_PASSWORD');
    expect((await change(PASSWORD)).status).toBe(200);
    expect((await user.get('/me')).status).toBe(200);
    expectError(await call('get', '/me', other.accessToken), 401, 'SESSION_EXPIRED');
    expectError(await login(user.email), 401, 'INVALID_CREDENTIALS');
  });

  it('NFR-04 xóa tài khoản xóa hết dữ liệu của người đó', async () => {
    const [user, other] = [await newUser(), await newUser()];
    for (const each of [user, other]) {
      await each.post('/goals', { content: 'Học' });
      await each.post('/feedback', { content: 'Tốt' });
      await each.post('/vocab/words', { word: 'a', meaning: 'b' });
    }
    expectError(await user.delete('/me', { password: 'sai' }), 400, 'WRONG_PASSWORD');
    expect((await user.delete('/me', { password: PASSWORD })).status).toBe(200);
    for (const model of userOwnedModels) expect(await model.countDocuments({ userId: user.id })).toBe(0);
    expect(await Vocabulary.countDocuments({ ownerId: user.id })).toBe(0);
    expect(await Vocabulary.countDocuments({ ownerId: other.id })).toBe(1);
    expectError(await user.get('/me'), 401, 'SESSION_EXPIRED');
    expect((await other.get('/today')).body.goals).toHaveLength(1);
  });
});
