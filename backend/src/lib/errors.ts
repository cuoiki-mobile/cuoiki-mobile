const DEFAULTS = {
  INVALID_CREDENTIALS: [401, 'Email hoặc mật khẩu không đúng.'],
  TOKEN_EXPIRED: [401, 'Access token đã hết hạn.'],
  SESSION_EXPIRED: [401, 'Phiên đăng nhập không còn hiệu lực.'],
  ACCOUNT_LOCKED: [429, 'Đăng nhập sai nhiều lần, hãy thử lại sau.'],
  RATE_LIMITED: [429, 'Gửi quá nhiều yêu cầu, hãy thử lại sau.'],
  EMAIL_EXISTS: [409, 'Email này đã được sử dụng.'],
  EXAM_INCOMPLETE: [409, 'Đề chưa đủ câu để xuất bản.'],
  ATTEMPT_CONFLICT: [409, 'Mã lượt thi đã thuộc người khác.'],
  VALIDATION_ERROR: [400, 'Dữ liệu gửi lên không hợp lệ.'],
  WRONG_PASSWORD: [400, 'Mật khẩu hiện tại không đúng.'],
  FORBIDDEN: [403, 'Không có quyền thực hiện.'],
  ACCOUNT_DISABLED: [403, 'Tài khoản đã bị quản trị viên khóa.'],
  NOT_FOUND: [404, 'Không tìm thấy dữ liệu.'],
  INTERNAL_ERROR: [500, 'Lỗi máy chủ.'],
} as const;

export type ErrorCode = keyof typeof DEFAULTS;
export const ERROR_CODES = Object.keys(DEFAULTS) as [ErrorCode, ...ErrorCode[]];

export class AppError extends Error {
  readonly status: number;

  constructor(
    readonly code: ErrorCode,
    readonly details?: Record<string, unknown>,
    options: { message?: string; status?: number } = {},
  ) {
    super(options.message ?? DEFAULTS[code][1]);
    this.status = options.status ?? DEFAULTS[code][0];
  }
}

export interface FieldIssue {
  path: string;
  message: string;
}

export const invalid = (...issues: FieldIssue[]) =>
  new AppError('VALIDATION_ERROR', { fields: issues }, { message: issues[0]?.message });
