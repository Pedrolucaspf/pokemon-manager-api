import { PrismaTrainerRepository } from '@infrastructure/database/prisma/prismaTrainer.repository';
import { PrismaTokenRepository } from '@infrastructure/database/prisma/prisma-token.repository';
import { GetCurrentUserUseCase } from '@application/getCurrentUser';
import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { AuthAdvancedController } from '@infrastructure/http/controllers/auth-advanced.controller';

export const makeAuthAdvancedController = (): AuthAdvancedController => {
  // 1. Instanciação dos Repositórios da camada de Infraestrutura
  const userRepository = new PrismaTrainerRepository();
  const tokenRepository = new PrismaTokenRepository();

  // 2. Instanciação dos Use Cases injetando as dependências de repositório (DIP)
  const getCurrentUserUseCase = new GetCurrentUserUseCase(userRepository);
  const refreshTokenUseCase = new RefreshTokenUseCase(
    tokenRepository,
    userRepository,
  );

  // 3. Instanciação do Controller agregando os Use Cases e o Repositório para Logout/Blacklist
  return new AuthAdvancedController(
    getCurrentUserUseCase,
    refreshTokenUseCase,
    tokenRepository,
  );
};
