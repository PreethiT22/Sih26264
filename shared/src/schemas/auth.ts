import { z } from 'zod';
import { createApiResponseSchema } from './common.js';

export const BureauSchema = z.enum([
  'APPROVAL',
  'GRIEVANCE',
  'POLICY',
  'VIGILANCE',
  'REGIONAL_WEST',
  'REGIONAL_NORTH',
  'REGIONAL_SOUTH'
]);
export type Bureau = z.infer<typeof BureauSchema>;

export const RoleSchema = z.enum([
  'DIRECTOR',
  'OFFICER',
  'REGIONAL_OFFICER',
  'AUDITOR',
  'ADMIN'
]);
export type Role = z.infer<typeof RoleSchema>;

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: RoleSchema,
  bureau: BureauSchema,
  region: z.string().optional(),
  title: z.string()
});
export type User = z.infer<typeof UserSchema>;

export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});
export type LoginRequest = z.infer<typeof LoginRequestSchema>;

export const AuthPayloadSchema = z.object({
  user: UserSchema,
  accessToken: z.string(),
  expiresIn: z.string()
});
export type AuthPayload = z.infer<typeof AuthPayloadSchema>;

export const AuthResponseSchema = createApiResponseSchema(AuthPayloadSchema);
export type AuthResponse = z.infer<typeof AuthResponseSchema>;

export const MeResponseSchema = createApiResponseSchema(UserSchema);
export type MeResponse = z.infer<typeof MeResponseSchema>;
