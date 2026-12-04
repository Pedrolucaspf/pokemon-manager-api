import { AuthenticateTrainerUseCase } from '@application/useCases/authenticateTrainer';
import { InMemoryTrainerRepository } from '@tests/mocks/in-memory-trainer-repository';
import { FakeHashProvider } from '../../mocks/fake-hash-provider';
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';

describe('AuthenticateTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let hashProvider: FakeHashProvider;
  let sut: AuthenticateTrainerUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    hashProvider = new FakeHashProvider();
    sut = new AuthenticateTrainerUseCase(trainerRepository, hashProvider);

    const hashedPassword = await hashProvider.generateHash('pikachu123');
    await trainerRepository.create(
      new Trainer({
        id: 'trainer-01',
        name: 'Ash Ketchum',
        email: 'ash@kanto.com',
        city: 'pallet',
        password: hashedPassword,
        role: 'USER',
      }),
    );
  });

  it('deve autenticar com credenciais válidas e retornar token JWT e dados do usuário', async () => {
    const result = await sut.execute({
      email: 'ash@kanto.com',
      password: 'pikachu123',
    });

    expect(result).toHaveProperty('token');
    expect(result.trainer.email).toBe('ash@kanto.com');
    expect(result.trainer).not.toHaveProperty('password');
  });

  it('deve lançar UnauthorizedError quando o e-mail não estiver cadastrado', async () => {
    await expect(
      sut.execute({
        email: 'desconhecido@kanto.com',
        password: 'pikachu123',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });

  it('deve lançar UnauthorizedError quando a senha estiver incorreta', async () => {
    await expect(
      sut.execute({
        email: 'ash@kanto.com',
        password: 'senhaErrada',
      }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
