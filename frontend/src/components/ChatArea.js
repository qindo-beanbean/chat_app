import React, { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import MessageInput from './MessageInput';
import MessageList from './MessageList';

const ChatContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  background-color: #36393f;
  height: 100vh;
`;

const ChatHeader = styled.div`
  padding: 0.75rem 1rem;
  background-color: #36393f;
  border-bottom: 1px solid #202225;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 60px;
`;

const ChannelInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ChannelIcon = styled.span`
  color: #8e9297;
  font-size: 1.2rem;
`;

const ChannelName = styled.h3`
  color: #ffffff;
  font-size: 1rem;
  font-weight: 600;
  margin: 0;
`;

const ChannelMemberCount = styled.span`
  color: #8e9297;
  font-size: 0.85rem;
  margin-left: 1rem;
`;

const MessagesContainer = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const WelcomeMessage = styled.div`
  text-align: center;
  color: #8e9297;
  padding: 2rem;
  background-color: #2f3136;
  border-radius: 8px;
  margin: 2rem auto;
  max-width: 600px;
`;

const WelcomeTitle = styled.h2`
  color: #ffffff;
  margin-bottom: 0.5rem;
  font-size: 1.5rem;
`;

const WelcomeText = styled.p`
  line-height: 1.5;
  margin: 0;
`;

const TypingIndicator = styled.div`
  padding: 0 1rem;
  color: #8e9297;
  font-size: 0.85rem;
  font-style: italic;
  min-height: 20px;
  display: flex;
  align-items: center;
`;

const ChatArea = ({ 
  currentChannel, 
  currentUser, 
  messages, 
  users, 
  onSendMessage,
  socket 
}) => {
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    // 监听输入状态
    socket.on('user_typing', ({ userId }) => {
      setTypingUsers(prev => {
        if (!prev.includes(userId)) {
          return [...prev, userId];
        }
        return prev;
      });
    });

    socket.on('user_stop_typing', ({ userId }) => {
      setTypingUsers(prev => prev.filter(id => id !== userId));
    });

    return () => {
      socket.off('user_typing');
      socket.off('user_stop_typing');
    };
  }, [socket]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleTyping = () => {
    if (!socket || !currentChannel || !currentUser) return;

    socket.emit('typing', {
      userId: currentUser.id,
      channelId: currentChannel.id
    });

    // 清除之前的定时器
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // 设置新的定时器，3秒后停止输入状态
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', {
        userId: currentUser.id,
        channelId: currentChannel.id
      });
    }, 3000);
  };

  const getTypingText = () => {
    const typingUserNames = typingUsers
      .filter(userId => userId !== currentUser?.id)
      .map(userId => {
        const user = users.find(u => u.id === userId);
        return user?.name || '某人';
      });

    if (typingUserNames.length === 0) return '';
    if (typingUserNames.length === 1) return `${typingUserNames[0]} 正在输入...`;
    if (typingUserNames.length === 2) return `${typingUserNames[0]} 和 ${typingUserNames[1]} 正在输入...`;
    return `${typingUserNames.slice(0, -1).join(', ')} 和 ${typingUserNames[typingUserNames.length - 1]} 正在输入...`;
  };

  if (!currentChannel) {
    return (
      <ChatContainer>
        <WelcomeMessage>
          <WelcomeTitle>欢迎来到聊天室！</WelcomeTitle>
          <WelcomeText>
            请从左侧选择一个频道开始聊天，或者创建一个新的频道。
          </WelcomeText>
        </WelcomeMessage>
      </ChatContainer>
    );
  }

  return (
    <ChatContainer>
      <ChatHeader>
        <ChannelInfo>
          <ChannelIcon>#</ChannelIcon>
          <ChannelName>{currentChannel.name}</ChannelName>
          <ChannelMemberCount>
            {currentChannel.members?.length || 0} 名成员
          </ChannelMemberCount>
        </ChannelInfo>
      </ChatHeader>

      <MessagesContainer>
        {messages.length === 0 ? (
          <WelcomeMessage>
            <WelcomeTitle>欢迎来到 #{currentChannel.name}</WelcomeTitle>
            <WelcomeText>
              这是 #{currentChannel.name} 频道的开始。
            </WelcomeText>
          </WelcomeMessage>
        ) : (
          <MessageList 
            messages={messages} 
            users={users} 
            currentUser={currentUser}
          />
        )}
        <div ref={messagesEndRef} />
      </MessagesContainer>

      <TypingIndicator>
        {getTypingText()}
      </TypingIndicator>

      <MessageInput
        onSendMessage={onSendMessage}
        onTyping={handleTyping}
        users={users}
        currentChannel={currentChannel}
      />
    </ChatContainer>
  );
};

export default ChatArea; 