import { BadRequestError } from '@domain/errors/bad-request-error';

export type UserRole = 'USER' | 'ADMIN';

export interface TrainerProps {
  id?: string;
  name: string;
  email: string;
  city: string;
  password: string;
  role?: UserRole;
  createdAt?: Date;
  updatedAt?: Date;
}

export class Trainer {
  private props: TrainerProps;

  constructor(props: TrainerProps) {
    if (!props.email.includes('@')) {
      throw new BadRequestError('E-mail em formato inválido.');
    }

    if (!props.password || props.password.length === 0) {
      throw new BadRequestError('A senha é obrigatória.');
    }

    props.createdAt = new Date();
    props.updatedAt = new Date();

    this.props = {
      ...props,
      role: props.role ?? 'USER',
    };
  }

  updatePassword(password: string) {
    this.props.password = password;
    this.props.updatedAt = new Date();
  }

  get id() {
    return this.props.id;
  }
  get name() {
    return this.props.name;
  }
  get email() {
    return this.props.email;
  }
  get city() {
    return this.props.city;
  }

  get password() {
    return this.props.password;
  }

  get role() {
    return this.props.role ?? 'USER';
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }
}
