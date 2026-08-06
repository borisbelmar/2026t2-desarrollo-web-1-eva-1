declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}

export {};
