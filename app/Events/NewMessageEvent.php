<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Broadcasting\PresenceChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Queue\SerializesModels;
use App\Models\Message;

class NewMessageEvent implements ShouldBroadcast
{
    use InteractsWithSockets, SerializesModels;
    public $message;

    public function __construct(Message $message)
    {
        $this->message = $message->load('sender');
    }

    public function broadcastOn()
    {
        return new PrivateChannel('ticket.' . $this->message->ticket_id);
    }

    public function broadcastWith()
    {
        return [
            'id' => $this->message->id,
            'ticket_id' => $this->message->ticket_id,
            'body' => $this->message->body,
            'attachment' => $this->message->attachment ? url('/storage/' . $this->message->attachment) : null,
            'sender' => [
                'id' => $this->message->sender->id,
                'name' => $this->message->sender->name,
                'role' => $this->message->sender->role,
            ],
            'created_at' => $this->message->created_at->toDateTimeString()
        ];
    }
}
