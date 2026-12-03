import { q } from '@/lib/db';
import { endpoint, visible } from '@/lib/http';

export const GET = endpoint(async ({ user, body, search }) => {
    return q(`SELECT p.*,r.name run_name,s.username,COALESCE((SELECT json_agg(json_build_object('id',c.id,'body',c.body,'username',cu.username)
        ORDER BY c.created_at) FROM comments c
        JOIN users cu ON cu.id=c.user_id
        WHERE c.post_id=p.id),'[]') comments FROM posts p
        JOIN playthroughs r ON r.id=p.playthrough_id
        JOIN users s ON s.id=p.user_id
        WHERE ${visible} AND ($2::boolean=false OR EXISTS(SELECT 1 FROM follows
        WHERE following_user_id=$1 AND followed_user_id=p.user_id))
        ORDER BY p.created_at DESC
        LIMIT 100`, [user, search.get('following') === 'true']);
});
