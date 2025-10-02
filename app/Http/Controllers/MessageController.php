<?php

namespace App\Http\Controllers;

use App\Models\Message;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Events\NewMessageEvent;

class MessageController extends Controller
{
    public function store(Request $req, $ticketId)
    {
        $ticket = Ticket::findOrFail($ticketId);
        $user = $req->user();
        // allow if owner or admin
        if (!$user->isAdmin() && $ticket->customer_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $req->validate(['body' => 'nullable|string', 'attachment' => 'nullable|file|max:5120']);
        $data = ['ticket_id' => $ticket->id, 'sender_id' => $user->id, 'body' => $req->body];
        if ($req->hasFile('attachment')) {
            $data['attachment'] = $req->file('attachment')->store('attachments', 'public');
        }
        $message = Message::create($data);

        // broadcast to ticket channel
        broadcast(new NewMessageEvent($message))->toOthers();

        return response()->json($message, 201);
    }
}
