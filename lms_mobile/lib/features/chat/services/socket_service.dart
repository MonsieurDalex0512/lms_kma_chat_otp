import 'package:socket_io_client/socket_io_client.dart' as io;
import 'package:shared_preferences/shared_preferences.dart';
import 'package:flutter/foundation.dart';
import '../../../core/api_client.dart';

class SocketService {
  io.Socket? _socket;
  bool _isConnected = false;
  String? _activeToken;
  Function(dynamic)? _messageCallback;
  Function()? onConnectCallback; 
  
  bool get isConnected => _isConnected;
  io.Socket? get socket => _socket;

  Future<void> connect() async {
    final prefs = await SharedPreferences.getInstance();
    final token = prefs.getString('access_token');

    if (token == null) {
      throw Exception('No access token found');
    }

    // Important: when switching accounts in the same app session,
    // force a fresh socket so sender identity matches current token.
    if (_socket != null && _activeToken != null && _activeToken != token) {
      debugPrint('SocketService: Token changed, recreating socket connection');
      _socket!.disconnect();
      _socket!.dispose();
      _socket = null;
      _isConnected = false;
      _activeToken = null;
    }

    if (_socket != null) {
       if (_isConnected) return;
       _socket!.connect();
       return;
    }

    debugPrint('Connecting to Socket.IO at: ${ApiClient.baseUrl}');
    
    _socket = io.io(
      ApiClient.baseUrl,
      io.OptionBuilder()
          .setPath('/socket.io') 
          .setTransports(['websocket', 'polling'])
          .setReconnectionAttempts(5)
          .enableAutoConnect()
          .enableForceNew()
          .setAuth({'token': token})
          .setExtraHeaders({'Authorization': 'Bearer $token'})
          .build(),
    );
    _activeToken = token;

    _setupSocketListeners();
    _socket!.connect();
  }
  
  void _setupSocketListeners() {
    if (_socket == null) return;

    _socket!.onConnect((_) {
      debugPrint('SocketService: Socket connected successfully');
      _isConnected = true;
      
      if (onConnectCallback != null) {
        onConnectCallback!();
      }
    });

    _socket!.onDisconnect((_) {
      debugPrint('SocketService: Socket disconnected');
      _isConnected = false;
    });

    _socket!.onConnectError((error) {
      debugPrint('SocketService: Socket connection error: $error');
      _isConnected = false;
    });

    _socket!.onError((error) {
      debugPrint('SocketService: Socket error: $error');
    });

    _socket!.onAny((event, data) {
      debugPrint('SocketService: DEBUG - Received event: $event');

    });

    _socket!.on('new_message', (data) {
      debugPrint('SocketService: *** RECEIVED new_message ***');
      if (_messageCallback != null) {
        _messageCallback!(data);
      } else {
        debugPrint('SocketService: WARNING - Received message but no callback registered');
      }
    });
  }

  void disconnect() {
    if (_socket != null) {
      _socket!.disconnect();
      _socket!.dispose(); 
      _socket = null;
      _isConnected = false;
      _activeToken = null;
    }
  }

  Future<void> joinGroup(int groupId) async {
    if (_socket == null || !_isConnected) {
      debugPrint('SocketService: ensure connected before joinGroup');
      await connect();
      int retries = 0;
      while (!_isConnected && retries < 10) {
        await Future.delayed(const Duration(milliseconds: 200));
        retries++;
      }
    }

    debugPrint('SocketService: Joining group: $groupId');
    _socket!.emitWithAck('join_group', {'group_id': groupId}, ack: (data) {
      debugPrint('SocketService: join_group ack response: $data');
    });
  }

  Future<void> leaveGroup(int groupId) async {
    if (_socket == null || !_isConnected) return;

    debugPrint('SocketService: Leaving group: $groupId');
    _socket!.emit('leave_group', {'group_id': groupId});
  }

  Future<void> sendMessage(int groupId, String encryptedContent) async {
    if (_socket == null || !_isConnected) {
       debugPrint('SocketService: ensure connected before sendMessage');
       await connect();
    }

    debugPrint('SocketService: Sending message to group $groupId');
    _socket!.emit('send_message', {
      'group_id': groupId,
      'encrypted_content': encryptedContent,
    });
  }

  void onNewMessage(Function(dynamic) callback) {
    debugPrint('SocketService: Updated message callback');
    _messageCallback = callback;
  }

  void offNewMessage() {
    debugPrint('SocketService: Cleared message callback');
    _messageCallback = null;
  }
}
