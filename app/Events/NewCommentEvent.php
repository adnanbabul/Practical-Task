<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;
use App\Models\Comment;

class NewCommentEvent implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;

    public $comment;

    public function __construct(Comment $comment)
    {
        $this->comment = $comment->load('user', 'ticket');
    }

    public function broadcastOn()
    {
        return new PrivateChannel('ticket.' . $this->comment->ticket_id);
    }

    public function broadcastWith()
    {
        return [
            'id' => $this->comment->id,
            'ticket_id' => $this->comment->ticket_id,
            'body' => $this->comment->body,
            'attachment' => $this->comment->attachment ? url('/storage/' . $this->comment->attachment) : null,
            'user' => [
                'id' => $this->comment->user->id,
                'name' => $this->comment->user->name,
                'role' => $this->comment->user->role,
            ],
            'created_at' => $this->comment->created_at->toDateTimeString()
        ];
    }
}
