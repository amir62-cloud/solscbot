interface UserSession {
  lastActivity: number;
  commandCount: number;
  warningCount: number;
}

interface UserActivity {
  type: string;
  timestamp: number;
  data?: any;
}

export class SecurityMiddleware {
  private rateLimiter: any;
  private userSessions: Map<number, UserSession> = new Map();
  private blockedUsers: Set<number> = new Set();
  private adminIds: number[] = [];

  constructor(adminIds: number[] = []) {
    this.adminIds = adminIds;
    // Simplified rate limiter initialization
    this.rateLimiter = {
      consume: async (userId: number) => {
        return Promise.resolve({ remainingPoints: 10, msBeforeNext: 60000 });
      }
    };
  }

  async checkMessage(msg: any): Promise<{ allowed: boolean; reason?: string }> {
    const userId = msg.from?.id;
    if (!userId) {
      return { allowed: false, reason: 'User ID not found' };
    }

    if (this.isBlocked(userId)) {
      return { allowed: false, reason: 'User is blocked' };
    }

    const rateLimitOk = await this.checkRateLimit(userId);
    if (!rateLimitOk) {
      return { allowed: false, reason: 'Rate limit exceeded' };
    }

    return { allowed: true };
  }

  async checkCallback(query: any): Promise<{ allowed: boolean; reason?: string }> {
    const userId = query.from?.id;
    if (!userId) {
      return { allowed: false, reason: 'User ID not found' };
    }

    if (this.isBlocked(userId)) {
      return { allowed: false, reason: 'User is blocked' };
    }

    const rateLimitOk = await this.checkRateLimit(userId);
    if (!rateLimitOk) {
      return { allowed: false, reason: 'Rate limit exceeded' };
    }

    return { allowed: true };
  }

  async checkRateLimit(userId: number): Promise<boolean> {
    try {
      const res = await this.rateLimiter.consume(userId);
      return true;
    } catch (error) {
      return false;
    }
  }

  isAdmin(userId: number): boolean {
    return this.adminIds.includes(userId);
  }

  isBlocked(userId: number): boolean {
    return this.blockedUsers.has(userId);
  }

  blockUser(userId: number): void {
    this.blockedUsers.add(userId);
  }

  unblockUser(userId: number): void {
    this.blockedUsers.delete(userId);
  }

  updateUserSession(userId: number, activity: UserActivity): void {
    const session = this.userSessions.get(userId) || {
      lastActivity: Date.now(),
      commandCount: 0,
      warningCount: 0
    };
    
    session.lastActivity = Date.now();
    session.commandCount++;
    
    this.userSessions.set(userId, session);
  }

  getUserSession(userId: number): UserSession | undefined {
    return this.userSessions.get(userId);
  }
}

export default SecurityMiddleware;
