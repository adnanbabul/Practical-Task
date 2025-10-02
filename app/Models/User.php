<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'role'];
    protected $hidden = ['password', 'remember_token'];

    public function tickets()
    {
        return $this->hasMany(Ticket::class, 'customer_id');
    }
    public function assignedTickets()
    {
        return $this->hasMany(Ticket::class, 'assigned_admin_id');
    }
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
    public function messages()
    {
        return $this->hasMany(Message::class, 'sender_id');
    }
    public function isAdmin()
    {
        return $this->role === 'admin';
    }
}
