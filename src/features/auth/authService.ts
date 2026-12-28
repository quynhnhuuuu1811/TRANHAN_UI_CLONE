export interface User {
  username: string
}

/** Đăng nhập giả lập: chỉ có UI, chấp nhận mọi tài khoản (kể cả để trống) và không gửi dữ liệu đi đâu. */
export async function login(username: string, _password: string): Promise<User> {
  await new Promise((resolve) => setTimeout(resolve, 700))
  return { username }
}
