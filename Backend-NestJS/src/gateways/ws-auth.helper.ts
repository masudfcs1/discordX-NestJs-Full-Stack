import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Socket } from 'socket.io';
import { JwtPayload } from '../common/interfaces/authenticated-user.interface';
import { AuthConfig } from '../config/auth.config';

export interface SocketUser {
  id: string;
  email: string;
}

export interface TypedSocketData {
  user?: SocketUser;
  voiceChannelId?: string;
}

export type TypedSocket = Socket<
  Record<string, never>,
  Record<string, never>,
  Record<string, never>,
  TypedSocketData
>;

export async function authenticateSocket(
  client: TypedSocket,
  jwtService: JwtService,
  configService: ConfigService,
  logger: Logger,
): Promise<SocketUser | null> {
  try {
    const authToken = client.handshake.auth?.token as string | undefined;
    const headerAuth = client.handshake.headers?.authorization;
    const rawToken =
      authToken ||
      (typeof headerAuth === 'string' && headerAuth.startsWith('Bearer ')
        ? headerAuth.slice(7)
        : undefined);

    if (!rawToken) {
      logger.warn(`Socket ${client.id} rejected: missing token`);
      client.disconnect(true);
      return null;
    }

    const authCfg = configService.get<AuthConfig>('auth');
    const payload = await jwtService.verifyAsync<JwtPayload>(rawToken, {
      secret: authCfg?.jwtAccessSecret,
    });

    if (payload.type !== 'access' || !payload.sub) {
      logger.warn(`Socket ${client.id} rejected: invalid token type`);
      client.disconnect(true);
      return null;
    }

    const user: SocketUser = { id: payload.sub, email: payload.email };
    client.data.user = user;
    return user;
  } catch (err) {
    logger.warn(
      `Socket ${client.id} authentication failed: ${err instanceof Error ? err.message : 'unknown'}`,
    );
    client.disconnect(true);
    return null;
  }
}
