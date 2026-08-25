import { useMutation } from '@tanstack/react-query';
import { SignInSchemaType } from '@/schemas/auth.schema';
import { loginApi, AuthData } from '@/services/api/auth';

export const useSignIn = () => {
  return useMutation<AuthData, Error, SignInSchemaType>({
    mutationFn: async (credentials: SignInSchemaType) => {
      // If NEXT_PUBLIC_USE_MOCK is set to true, use mock responses for offline testing
      if (process.env.NEXT_PUBLIC_USE_MOCK === 'true') {
        await new Promise((resolve) => setTimeout(resolve, 600));
        const emailLower = credentials.email.toLowerCase();

        if (emailLower.includes('invalid') || credentials.password === 'wrongpass') {
          throw new Error('Invalid email or password. Please verify your credentials and try again.');
        }

        if (emailLower.includes('locked') || emailLower.includes('disabled')) {
          throw new Error('Account temporarily locked due to multiple failed sign-in attempts.');
        }

        const mockData: AuthData = {
          token: 'mock-jwt-token-12345',
          refreshToken: 'mock-refresh-token-67890',
          expiresIn: 3600,
          user: {
            id: 'user-001',
            fullName: 'Operations Specialist',
            email: credentials.email,
            role: 'security_analyst',
            isActive: true
          }
        };

        if (typeof window !== 'undefined') {
          localStorage.setItem('token', mockData.token);
          localStorage.setItem('refreshToken', mockData.refreshToken);
          localStorage.setItem('user', JSON.stringify(mockData.user));
        }

        return mockData;
      }

      // Call live deployed backend endpoint: POST https://mseso.arclabs.et/api/v1/auth/login
      return await loginApi(credentials);
    }
  });
};
