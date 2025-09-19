const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// 模拟数据存储
let users = [
  { id: '1', name: 'Qindo', avatar: '👤', status: 'online' },
  { id: '2', name: '李四', avatar: '👨', status: 'online' },
  { id: '3', name: '王五', avatar: '👩', status: 'away' },
  { id: '4', name: '赵六', avatar: '🧑', status: 'online' },
  { id: '5', name: '刘七', avatar: '👱', status: 'offline' }
];

let channels = [
  { 
    id: '1', 
    name: '通用讨论', 
    type: 'channel',
    isPublic: true,
    members: ['1', '2', '3', '4', '5'],
    createdBy: '1',
    createdAt: new Date().toISOString()
  },
  { 
    id: '2', 
    name: '项目开发', 
    type: 'channel',
    isPublic: true,
    members: ['1', '2', '4'],
    createdBy: '1',
    createdAt: new Date().toISOString()
  }
];

let messages = [
  {
    id: '1',
    channelId: '1',
    userId: '1',
    content: '大家好！欢迎来到聊天室 👋',
    timestamp: new Date().toISOString(),
    mentions: []
  },
  {
    id: '2',
    channelId: '1',
    userId: '2',
    content: '你好！@张三 感谢邀请',
    timestamp: new Date().toISOString(),
    mentions: ['1']
  }
];

// API 路由
app.get('/api/users', (req, res) => {
  res.json(users);
});

app.get('/api/channels', (req, res) => {
  const { userId } = req.query;
  
  if (userId) {
    // 返回用户可以访问的频道和群聊
    const userChannels = channels.filter(channel => 
      channel.isPublic || channel.members.includes(userId)
    );
    res.json(userChannels);
  } else {
    // 返回所有公开频道
    const publicChannels = channels.filter(channel => channel.isPublic);
    res.json(publicChannels);
  }
});

app.post('/api/channels', (req, res) => {
  const { name, members, createdBy, type = 'channel', isPublic = true } = req.body;
  
  // 为群聊生成名称
  let channelName = name;
  if (type === 'group' && !name) {
    const memberNames = members.map(memberId => {
      const user = users.find(u => u.id === memberId);
      return user ? user.name : '未知用户';
    });
    channelName = memberNames.join(', ');
  }
  
  const newChannel = {
    id: uuidv4(),
    name: channelName,
    type, // 'channel' 或 'group'
    isPublic,
    members: [...new Set([createdBy, ...members])], // 确保创建者也在成员列表中
    createdBy,
    createdAt: new Date().toISOString()
  };
  
  channels.push(newChannel);
  
  // 通知相关用户新频道/群聊创建
  if (isPublic) {
    io.emit('channel_created', newChannel);
  } else {
    // 只通知群聊成员
    newChannel.members.forEach(memberId => {
      io.emit(`user_${memberId}_channel_created`, newChannel);
    });
  }
  
  res.json(newChannel);
});

// 新增：创建群聊的专用接口
app.post('/api/groups', (req, res) => {
  const { members, createdBy, name } = req.body;
  
  // 检查是否已存在相同成员的群聊
  const sortedMembers = [...new Set([createdBy, ...members])].sort();
  const existingGroup = channels.find(channel => 
    channel.type === 'group' && 
    JSON.stringify(channel.members.sort()) === JSON.stringify(sortedMembers)
  );
  
  if (existingGroup) {
    return res.json(existingGroup);
  }
  
  // 生成群聊名称
  let groupName = name;
  if (!groupName) {
    const memberNames = sortedMembers.map(memberId => {
      const user = users.find(u => u.id === memberId);
      return user ? user.name : '未知用户';
    });
    groupName = memberNames.join(', ');
  }
  
  const newGroup = {
    id: uuidv4(),
    name: groupName,
    type: 'group',
    isPublic: false,
    members: sortedMembers,
    createdBy,
    createdAt: new Date().toISOString()
  };
  
  channels.push(newGroup);
  
  console.log('群聊创建成功:', newGroup);
  
  // 通知群聊成员
  newGroup.members.forEach(memberId => {
    console.log(`通知用户 ${memberId} 群聊创建`);
    io.emit(`user_${memberId}_group_created`, newGroup);
  });
  
  res.json(newGroup);
});

app.get('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const channelMessages = messages.filter(msg => msg.channelId === channelId);
  res.json(channelMessages);
});

app.post('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const { userId, content, mentions = [] } = req.body;
  
  const newMessage = {
    id: uuidv4(),
    channelId,
    userId,
    content,
    timestamp: new Date().toISOString(),
    mentions
  };
  
  messages.push(newMessage);
  
  // 通过Socket.io实时发送消息
  io.to(channelId).emit('new_message', newMessage);
  
  res.json(newMessage);
});

// Socket.io 连接处理
io.on('connection', (socket) => {
  console.log('用户连接:', socket.id);

  // 用户加入频道
  socket.on('join_channel', (channelId) => {
    socket.join(channelId);
    console.log(`用户 ${socket.id} 加入频道 ${channelId}`);
  });

  // 用户离开频道
  socket.on('leave_channel', (channelId) => {
    socket.leave(channelId);
    console.log(`用户 ${socket.id} 离开频道 ${channelId}`);
  });

  // 用户正在输入
  socket.on('typing', (data) => {
    socket.to(data.channelId).emit('user_typing', {
      userId: data.userId,
      channelId: data.channelId
    });
  });

  // 用户停止输入
  socket.on('stop_typing', (data) => {
    socket.to(data.channelId).emit('user_stop_typing', {
      userId: data.userId,
      channelId: data.channelId
    });
  });

  socket.on('disconnect', () => {
    console.log('用户断开连接:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
}); 