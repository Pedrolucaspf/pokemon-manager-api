import { GetCurrentUserUseCase } from '@application/getCurrentUser';
import { InMemoryTrainerRepository } from '../../mocks/in-memory-trainer-repository';
import { Trainer } from '@domain/entities/trainer';
import { NotFoundError } from '@domain/errors/not-found-error';

describe('GetCurrentTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let sut: GetCurrentUserUseCase;

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    sut = new GetCurrentUserUseCase(trainerRepository);
  });

  it('deve retornar os dados públicos do usuário sem expor o campo password', async () => {
    await trainerRepository.create(
      new Trainer({
        id: 'trainer-99',
        name: 'May',
        email: 'may@hoenn.com',
        city: 'hoenn',
        password: 'secret_hash_value',
        role: 'USER',
      }),
    );

    const profile = await sut.execute('trainer-99');

    expect(profile.id).toBe('trainer-99');
    expect(profile.email).toBe('may@hoenn.com');
    expect(profile).not.toHaveProperty('password');
  });

  it('deve lançar NotFoundError se o usuário não existir', async () => {
    await expect(sut.execute('id-inexistente')).rejects.toBeInstanceOf(
      NotFoundError,
    );
  });
});
