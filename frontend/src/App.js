import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import io from 'socket.io-client';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import UserLogin from './components/UserLogin';
import axios from 'axios';

const AppContainer = styled.div`
  display: flex;
  height: 100vh;
  background-color: #36393f;
  color: #dcddde;
`;

const MobileToggle = styled.button`
  display: none;
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 1001;
  background-color: #5865f2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.5rem;
  cursor: pointer;
  font-size: 1.2rem;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const DesktopSidebar = styled.div`
  @media (max-width: 768px) {
    display: none;
  }
`;

const MobileSidebar = styled.div`
  display: none;
  
  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'block' : 'none'};
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100vh;
    z-index: 1000;
    background-color: rgba(0, 0, 0, 0.5);
    
    > div {
      width: 300px;
      height: 100%;
      box-shadow: 2px 0 10px rgba(0, 0, 0, 0.3);
    }
  }
`;

const socket = io('http://localhost:5000');

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [channels, setChannels] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [messages, setMessages] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // 获取用户列表
    fetchUsers();
    
    return () => {
      socket.off('new_message');
      socket.off('channel_created');
      socket.off('group_created');
    };
  }, []);

  useEffect(() => {
    if (currentUser) {
      // 获取频道列表
      fetchChannels();
      
      // Socket事件监听
      socket.on('new_message', (message) => {
        setMessages(prev => [...prev, message]);
      });
      
      socket.on('channel_created', (channel) => {
        setChannels(prev => [...prev, channel]);
      });
      
      // 监听群聊创建事件
      socket.on(`user_${currentUser.id}_group_created`, (group) => {
        console.log('收到群聊创建事件:', group);
        setChannels(prev => {
          const exists = prev.find(ch => ch.id === group.id);
          if (!exists) {
            return [...prev, group];
          }
          return prev;
        });
      });
      
      socket.on(`user_${currentUser.id}_channel_created`, (channel) => {
        console.log('收到频道创建事件:', channel);
        setChannels(prev => {
          const exists = prev.find(ch => ch.id === channel.id);
          if (!exists) {
            return [...prev, channel];
          }
          return prev;
        });
      });
    }
  }, [currentUser]);

  const fetchUsers = async () => {
    try {
      const response = await axios.get('/api/users');
      setUsers(response.data);
    } catch (error) {
      console.error('获取用户列表失败:', error);
    }
  };

  const fetchChannels = async () => {
    try {
      const response = await axios.get(`/api/channels${currentUser ? `?userId=${currentUser.id}` : ''}`);
      setChannels(response.data);
      // 默认选择第一个频道
      if (response.data.length > 0) {
        setCurrentChannel(response.data[0]);
      }
    } catch (error) {
      console.error('获取频道列表失败:', error);
    }
  };

  const handleChannelSelect = async (channel) => {
    setCurrentChannel(channel);
    setSidebarOpen(false); // 移动端选择频道后关闭侧边栏
    
    // 离开当前频道，加入新频道
    if (currentChannel) {
      socket.emit('leave_channel', currentChannel.id);
    }
    socket.emit('join_channel', channel.id);
    
    // 获取频道消息
    try {
      const response = await axios.get(`/api/channels/${channel.id}/messages`);
      setMessages(response.data);
    } catch (error) {
      console.error('获取消息失败:', error);
    }
  };

  const handleSendMessage = async (content, mentions = []) => {
    if (!currentUser || !currentChannel) return false;
    
    try {
      await axios.post(`/api/channels/${currentChannel.id}/messages`, {
        userId: currentUser.id,
        content,
        mentions
      });
      return true; // 发送成功
    } catch (error) {
      console.error('发送消息失败:', error);
      return false; // 发送失败
    }
  };

  const handleCreateChannel = async (channelData) => {
    try {
      await axios.post('/api/channels', {
        ...channelData,
        createdBy: currentUser.id
      });
      setSidebarOpen(false); // 创建频道后关闭侧边栏
    } catch (error) {
      console.error('创建频道失败:', error);
    }
  };

  const handleCreateGroup = async (groupData) => {
    try {
      const response = await axios.post('/api/groups', {
        ...groupData,
        createdBy: currentUser.id
      });
      
      console.log('群聊创建成功:', response.data);
      
      // 添加到频道列表（如果不存在的话）
      setChannels(prev => {
        const exists = prev.find(ch => ch.id === response.data.id);
        if (!exists) {
          return [...prev, response.data];
        }
        return prev;
      });
      
      // 直接切换到新创建的群聊
      setCurrentChannel(response.data);
      setSidebarOpen(false); // 创建群聊后关闭侧边栏
      
      // 获取群聊消息
      try {
        const messagesResponse = await axios.get(`/api/channels/${response.data.id}/messages`);
        setMessages(messagesResponse.data);
      } catch (error) {
        console.error('获取群聊消息失败:', error);
      }
    } catch (error) {
      console.error('创建群聊失败:', error);
    }
  };

  if (!currentUser) {
    return <UserLogin users={users} onUserSelect={setCurrentUser} />;
  }

  return (
    <AppContainer>
      <MobileToggle onClick={() => setSidebarOpen(!sidebarOpen)}>
        ☰
      </MobileToggle>
      
      {/* Desktop sidebar */}
      <DesktopSidebar>
        <Sidebar
          users={users}
          channels={channels}
          currentChannel={currentChannel}
          currentUser={currentUser}
          onChannelSelect={handleChannelSelect}
          onCreateChannel={handleCreateChannel}
          onCreateGroup={handleCreateGroup}
        />
      </DesktopSidebar>
      
      {/* Mobile sidebar */}
      <MobileSidebar isOpen={sidebarOpen} onClick={() => setSidebarOpen(false)}>
        <div onClick={(e) => e.stopPropagation()}>
          <Sidebar
            users={users}
            channels={channels}
            currentChannel={currentChannel}
            currentUser={currentUser}
            onChannelSelect={handleChannelSelect}
            onCreateChannel={handleCreateChannel}
            onCreateGroup={handleCreateGroup}
          />
        </div>
      </MobileSidebar>
      
      <ChatArea
        currentChannel={currentChannel}
        currentUser={currentUser}
        messages={messages}
        users={users}
        onSendMessage={handleSendMessage}
        socket={socket}
      />
    </AppContainer>
  );
}

export default App; 