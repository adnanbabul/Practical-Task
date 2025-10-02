<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use App\Events\NewCommentEvent;

class CommentController extends Controller
{
    public function store(Request $req, $ticketId)
    {
        $ticket = Ticket::findOrFail($ticketId);
        $user = $req->user();
        if (!$user->isAdmin() && $ticket->customer_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $req->validate([
            'body' => 'required|string',
            'attachment' => 'nullable|file|max:5120'
        ]);

        $data = ['ticket_id' => $ticket->id, 'user_id' => $user->id, 'body' => $req->body];
        if ($req->hasFile('attachment')) {
            $data['attachment'] = $req->file('attachment')->store('attachments', 'public');
        }
        $comment = Comment::create($data);

        // Fire broadcast event (optional)
        event(new NewCommentEvent($comment));

        return response()->json($comment, 201);
    }
}
