<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class Ticket extends Model
{
    use HasFactory;
    protected $fillable = ['customer_id', 'assigned_admin_id', 'subject', 'description', 'category', 'priority', 'status', 'attachment'];

    public function customer()
    {
        return $this->belongsTo(User::class, 'customer_id');
    }
    public function assignedAdmin()
    {
        return $this->belongsTo(User::class, 'assigned_admin_id');
    }
    public function comments()
    {
        return $this->hasMany(Comment::class);
    }
    public function messages()
    {
        return $this->hasMany(Message::class);
    }
}
