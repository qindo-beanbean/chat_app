import React from 'react';
import styled from 'styled-components';

const MessageContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const MessageItem = styled.div`
  display: flex;
  gap: 1rem;
  padding: 0.5rem;
  border-radius: 4px;
  transition: background-color 0.1s ease;
  
  &:hover {
    background-color: rgba(4, 4, 5, 0.07);
  }
`;

const MessageAvatar = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: #5865f2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  flex-shrink: 0;
`;

const MessageContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const MessageHeader = styled.div`
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  margin-bottom: 0.25rem;
`;

const MessageAuthor = styled.span`
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  
  &:hover {
    text-decoration: underline;
  }
`;

const MessageTimestamp = styled.span`
  color: #72767d;
  font-size: 0.75rem;
  margin-left: 0.5rem;
`;

const MessageText = styled.div`
  color: #dcddde;
  font-size: 0.9rem;
  line-height: 1.375;
  word-wrap: break-word;
  white-space: pre-wrap;
`;

const Mention = styled.span`
  background-color: rgba(88, 101, 242, 0.15);
  color: #dee0fc;
  padding: 0 2px;
  border-radius: 3px;
  font-weight: 500;
  cursor: pointer;
  
  &:hover {
    background-color: rgba(88, 101, 242, 0.3);
  }
`;

const MessageList = ({ messages, users, currentUser }) => {
  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  const renderMessageContent = (content, mentions) => {
    if (!mentions || mentions.length === 0) {
      return content;
    }

    let processedContent = content;
    
    // 处理@提及
    mentions.forEach(userId => {
      const user = users.find(u => u.id === userId);
      if (user) {
        const mentionRegex = new RegExp(`@${user.name}`, 'g');
        processedContent = processedContent.replace(
          mentionRegex, 
          `<mention data-user-id="${userId}">@${user.name}</mention>`
        );
      }
    });

    // 将处理后的内容转换为React元素
    const parts = processedContent.split(/(<mention[^>]*>.*?<\/mention>)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('<mention')) {
        const userIdMatch = part.match(/data-user-id="([^"]+)"/);
        const textMatch = part.match(/>([^<]+)</);
        
        if (userIdMatch && textMatch) {
          const userId = userIdMatch[1];
          const text = textMatch[1];
          const isMentionedUser = userId === currentUser?.id;
          
          return (
            <Mention 
              key={index}
              style={isMentionedUser ? {
                backgroundColor: 'rgba(250, 166, 26, 0.15)',
                color: '#faa61a'
              } : {}}
            >
              {text}
            </Mention>
          );
        }
      }
      return part;
    });
  };

  const getUserById = (userId) => {
    return users.find(user => user.id === userId);
  };

  return (
    <MessageContainer>
      {messages.map((message) => {
        const author = getUserById(message.userId);
        const isOwnMessage = message.userId === currentUser?.id;
        
        return (
          <MessageItem key={message.id}>
            <MessageAvatar>
              {author?.avatar || '👤'}
            </MessageAvatar>
            <MessageContent>
              <MessageHeader>
                <MessageAuthor 
                  style={isOwnMessage ? { color: '#00d4aa' } : {}}
                >
                  {author?.name || '未知用户'}
                </MessageAuthor>
                <MessageTimestamp>
                  {formatTime(message.timestamp)}
                </MessageTimestamp>
              </MessageHeader>
              <MessageText>
                {renderMessageContent(message.content, message.mentions)}
              </MessageText>
            </MessageContent>
          </MessageItem>
        );
      })}
    </MessageContainer>
  );
};

export default MessageList; 