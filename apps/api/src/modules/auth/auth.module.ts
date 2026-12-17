import { Module } from "@nestjs/common";
import { AdminGuard } from "../../commons/guards/admin.guard";
import { AuthGuard } from "../../commons/guards/auth.guard";
import { OptionalAuthGuard } from "../../commons/guards/optional-auth.guard";
import { UsersDataModule } from "../users/users-data.module";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { LoginAttemptsRepository } from "./repositories/login-attempts.repository";
import { SessionsRepository } from "./repositories/sessions.repository";
import { AuthCookiesService } from "./services/auth-cookies.service";
import { PasswordService } from "./services/password.service";
import { SessionService } from "./services/session.service";
import { TokenService } from "./services/token.service";

@Module({
  imports: [UsersDataModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    SessionService,
    TokenService,
    PasswordService,
    AuthCookiesService,
    SessionsRepository,
    LoginAttemptsRepository,
    AuthGuard,
    OptionalAuthGuard,
    AdminGuard,
  ],
  exports: [AuthGuard, OptionalAuthGuard, AdminGuard, SessionService, PasswordService, AuthCookiesService],
})
export class AuthModule {}
