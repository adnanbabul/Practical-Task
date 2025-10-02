<?php

use Illuminate\Support\Facades\Broadcast;

/*
|--------------------------------------------------------------------------
| Broadcast Channels
|--------------------------------------------------------------------------
|
| Here you may register all of the event broadcasting channels that your
| application supports. The given channel authorization callbacks are
| used to check if an authenticated user can listen to the channel.
|
*/

// Private channel for 1:1 chat between users
Broadcast::channel('chat.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});

// Example: notifications channel (optional)
Broadcast::channel('notifications.{userId}', function ($user, $userId) {
    return (int) $user->id === (int) $userId;
});

// Ticket channel for real-time chat and comments
Broadcast::channel('ticket.{ticketId}', function ($user, $ticketId) {
    // check if user has access to the ticket (customer owns it or user is admin)
    $ticket = \App\Models\Ticket::find($ticketId);
    if (!$ticket) return false;

    return $user->isAdmin() || $ticket->customer_id === $user->id;
});
