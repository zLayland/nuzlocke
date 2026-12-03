import { logout } from '@/lib/auth';
import { endpoint } from '@/lib/http';

export const POST = endpoint(async () => {
    await logout();
    return { ok: true };
});
