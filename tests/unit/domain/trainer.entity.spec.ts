import { Trainer } from '@domain/entities/trainer';

describe('Trainer Entity (Unit)', () => {
  it('deve atribuir role USER e gerar timestamps automaticamente quando não informados', () => {
    const trainer = new Trainer({
      name: 'Professor Oak',
      email: 'oak@pallet.com',
      city: 'pallet',
      password: 'hashed_password',
    });

    expect(trainer.role).toBe('USER');
    expect(trainer.createdAt).toBeInstanceOf(Date);
    expect(trainer.updatedAt).toBeInstanceOf(Date);
  });

  it('deve atualizar a senha e renovar o timestamp updatedAt', () => {
    const pastDate = new Date('2025-01-01T10:00:00Z');
    const trainer = new Trainer({
      name: 'Blue Oak',
      email: 'blue@viridian.com',
      city: 'viridian',
      password: 'old_hashed_password',
      updatedAt: pastDate,
    });

    trainer.updatePassword('new_hashed_password');

    expect(trainer.updatedAt).toBeDefined();
    expect(trainer.password).toBe('new_hashed_password');
    expect(trainer.updatedAt!.getTime()).toBeGreaterThan(pastDate.getTime());
  });
});
