import { RefreshTokenUseCase } from '@application/useCases/refreshToken';
import { InMemoryTokenRepository } from '../../mocks/in-memory-token-repository';
import { InMemoryTrainerRepository } from '../../mocks/in-memory-trainer-repository';
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

describe('RefreshTokenUseCase (Unit)', () => {
  let tokenRepository: InMemoryTokenRepository;
  let trainerRepository: InMemoryTrainerRepository;
  let sut: RefreshTokenUseCase;

  beforeEach(() => {
    tokenRepository = new InMemoryTokenRepository();
    trainerRepository = new InMemoryTrainerRepository();
    sut = new RefreshTokenUseCase(tokenRepository, trainerRepository);
  });

  it('deve emitir um novo par de Access Token e Refresh Token rotacionado quando válido', async () => {
    // Arrange
    const trainer = new Trainer({
      id: 'trainer-123',
      name: 'Lance Dragonmaster',
      email: 'lance@indigo.com',
      city: 'indigo',
      password: 'hashed_password',
      role: 'ADMIN',
    });
    await trainerRepository.create(trainer);

    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 7);
    await tokenRepository.createRefreshToken(
      'trainer-123',
      'valid-refresh-uuid',
      futureDate,
    );

    // Act
    const response = await sut.execute({ refreshToken: 'valid-refresh-uuid' });

    // Assert
    expect(response).toHaveProperty('token');
    expect(response).toHaveProperty('refreshToken');
    expect(response.refreshToken).not.toBe('valid-refresh-uuid'); // Garante rotação
    expect(tokenRepository.refreshTokens).toHaveLength(1);
    expect(tokenRepository.refreshTokens[0].token).toBe(response.refreshToken);
  });

  it('deve lançar UnauthorizedError se o Refresh Token não existir no repositório', async () => {
    await expect(
      sut.execute({ refreshToken: 'non-existent-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve lançar UnauthorizedError e remover o token caso esteja expirado', async () => {
    // Arrange
    const pastDate = new Date();
    pastDate.setMinutes(pastDate.getMinutes() - 10); // Expirado há 10 minutos
    await tokenRepository.createRefreshToken(
      'trainer-123',
      'expired-token',
      pastDate,
    );

    // Act & Assert
    await expect(
      sut.execute({ refreshToken: 'expired-token' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);

    // Garante que o token vencido foi expurgado
    expect(tokenRepository.refreshTokens).toHaveLength(0);
  });
});
