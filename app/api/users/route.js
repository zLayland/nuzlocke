import { q } from '@/lib/db';
import { endpoint } from '@/lib/http';

export const GET = endpoint(async ({ user }) => {
    return q(`SELECT id,username,bio,EXISTS(SELECT 1 FROM follows
        WHERE following_user_id=$1 AND followed_user_id=users.id) AS following FROM users
        WHERE id IS DISTINCT FROM $1
        ORDER BY username`, [user]);
});
