function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error('JWT_SECRET não definido nas variáveis de ambiente.');
  }

  return secret;
}

export const JWT_SECRET = getJwtSecret();
