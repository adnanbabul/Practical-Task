<?php

namespace App\Http\Controllers;

use App\Models\Ticket;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class TicketController extends Controller
{
    public function index(Request $req)
    {
        $user = $req->user();
        if ($user->isAdmin()) {
            $tickets = Ticket::with(['customer', 'assignedAdmin', 'comments'])->latest()->paginate(15);
        } else {
            $tickets = Ticket::with(['assignedAdmin', 'comments'])->where('customer_id', $user->id)->latest()->paginate(15);
        }
        return response()->json($tickets);
    }

    public function store(Request $req)
    {
        $req->validate([
            'subject' => 'required|string',
            'description' => 'nullable|string',
            'category' => 'nullable|string',
            'priority' => 'in:low,medium,high',
            'attachment' => 'nullable|file|max:5120'
        ]);

        $data = $req->only(['subject', 'description', 'category', 'priority']);
        $data['customer_id'] = $req->user()->id;
        if ($req->hasFile('attachment')) {
            $path = $req->file('attachment')->store('attachments', 'public');
            $data['attachment'] = $path;
        }
        $ticket = Ticket::create($data);
        return response()->json($ticket, 201);
    }

    public function show(Request $req, Ticket $ticket)
    {
        $user = $req->user();
        if (!$user->isAdmin() && $ticket->customer_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        $ticket->load(['customer', 'assignedAdmin', 'comments.user', 'messages.sender']);
        return response()->json($ticket);
    }

    public function update(Request $req, Ticket $ticket)
    {
        $user = $req->user();
        if (!$user->isAdmin() && $ticket->customer_id !== $user->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $req->validate([
            'subject' => 'sometimes|string',
            'description' => 'nullable|string',
            'category' => 'nullable|string',
            'priority' => 'in:low,medium,high',
            'status' => 'in:open,in_progress,resolved,closed',
            'assigned_admin_id' => 'nullable|exists:users,id',
            'attachment' => 'nullable|file|max:5120'
        ]);

        // Different permissions for admin vs customer
        if ($user->isAdmin()) {
            // Admins can update everything
            $data = $req->only(['subject', 'description', 'category', 'priority', 'status', 'assigned_admin_id']);
        } else {
            // Customers can only update basic info, not status or admin assignment
            $data = $req->only(['subject', 'description', 'category', 'priority']);
        }

        if ($req->hasFile('attachment')) {
            // delete old if exists
            if ($ticket->attachment) Storage::disk('public')->delete($ticket->attachment);
            $path = $req->file('attachment')->store('attachments', 'public');
            $data['attachment'] = $path;
        }
        $ticket->update($data);
        return response()->json($ticket);
    }

    public function destroy(Request $req, Ticket $ticket)
    {
        $user = $req->user();
        // Only admins can delete tickets
        if (!$user->isAdmin()) {
            return response()->json(['message' => 'Only administrators can delete tickets'], 403);
        }
        // delete attachments
        if ($ticket->attachment) Storage::disk('public')->delete($ticket->attachment);
        $ticket->delete();
        return response()->json(['message' => 'Ticket deleted successfully']);
    }
}
