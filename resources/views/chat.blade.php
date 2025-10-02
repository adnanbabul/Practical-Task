@extends('layouts.app')

@section('content')
    <div class="container">
        <h3>Chat with User {{ $receiver->name }}</h3>
        <div id="messages" style="border:1px solid #ccc; padding:10px; height:300px; overflow-y:scroll;">
            @foreach ($messages as $msg)
                <div><strong>{{ $msg->sender->name }}:</strong> {{ $msg->message }}</div>
            @endforeach
        </div>

        <input type="text" id="messageInput" class="form-control mt-2" placeholder="Type a message">
        <button id="sendBtn" class="btn btn-primary mt-2">Send</button>
    </div>
@endsection

@section('scripts')
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            let userId = {{ auth()->id() }};
            let receiverId = {{ $receiver->id }};
            let messagesDiv = document.getElementById('messages');

            // Listen for new messages
            window.Echo.private('chat.' + userId)
                .listen('.new-message', (e) => {
                    if (e.sender.id !== userId) {
                        let div = document.createElement('div');
                        div.innerHTML = `<strong>${e.sender.name}:</strong> ${e.message}`;
                        messagesDiv.appendChild(div);
                        messagesDiv.scrollTop = messagesDiv.scrollHeight;
                    }
                });

            // Send message
            document.getElementById('sendBtn').addEventListener('click', function() {
                let msg = document.getElementById('messageInput').value;
                if (msg.trim() === '') return;

                fetch('{{ route('messages.store') }}', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': '{{ csrf_token() }}'
                        },
                        body: JSON.stringify({
                            receiver_id: receiverId,
                            message: msg
                        })
                    })
                    .then(res => res.json())
                    .then(data => {
                        let div = document.createElement('div');
                        div.innerHTML = `<strong>You:</strong> ${data.message}`;
                        messagesDiv.appendChild(div);
                        messagesDiv.scrollTop = messagesDiv.scrollHeight;
                        document.getElementById('messageInput').value = '';
                    });
            });
        });
    </script>
@endsection
