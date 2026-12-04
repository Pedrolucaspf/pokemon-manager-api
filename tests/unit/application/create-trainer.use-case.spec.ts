import { CreateTrainerUseCase } from '@application/useCases/createTrainer';
import { InMemoryTrainerRepository } from '../../mocks/in-memory-trainer-repository';
import { FakeHashProvider } from '../../mocks/fake-hash-provider';
import { ConflictError } from '@domain/errors/conflict-error';

describe('CreateTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let hashProvider: FakeHashProvider;
  let sut: CreateTrainerUseCase; // SUT = System Under Test

  beforeEach(() => {
    // Isola cada teste em um ambiente limpo
    trainerRepository = new InMemoryTrainerRepository();
    hashProvider = new FakeHashProvider();
    sut = new CreateTrainerUseCase(trainerRepository, hashProvider);
  });

  it('deve cadastrar um novo treinador com senha hasheada e papel USER por padrão', async () => {
    // 1. Arrange
    const input = {
      name: 'Ash Ketchum',
      email: 'ash@palettown.com',
      city: 'pallet',
      password: 'pikachuMaster123',
    };

    // 2. Act
    const trainer = await sut.execute(input);

    // 3. Assert
    expect(trainer).toHaveProperty('id');
    expect(trainer.name).toBe(input.name);
    expect(trainer.email).toBe(input.email);
    expect(trainer.password).toBe('hashed_pikachuMaster123'); // Valida aplicação do hash
    expect(trainer.role).toBe('USER'); // Garante papel de menor privilégio
    expect(trainerRepository.items).toHaveLength(1);
    expect(trainerRepository.items[0].email).toBe(input.email);
  });

  it('deve rejeitar o cadastro lançando ConflictError caso o e-mail já esteja em uso', async () => {
    // 1. Arrange: pré-cadastra um usuário com o mesmo e-mail
    await sut.execute({
      name: 'Gary Oak',
      email: 'gary@palettown.com',
      city: 'pallet',
      password: 'blastoiseRocks123',
    });

    // 2. Act & 3. Assert: tenta recadastrar com o mesmo e-mail
    await expect(
      sut.execute({
        name: 'Gary Clone',
        email: 'gary@palettown.com',
        city: 'pallet',
        password: 'outraSenha123',
      }),
    ).rejects.toBeInstanceOf(ConflictError);

    // Garante que o usuário duplicado não foi inserido
    expect(trainerRepository.items).toHaveLength(1);
  });
});
