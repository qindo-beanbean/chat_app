import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';

const InputContainer = styled.div`
  padding: 1rem;
  background-color: #36393f;
  border-top: 1px solid #202225;
  position: relative;
`;

const InputWrapper = styled.div`
  position: relative;
  background-color: #40444b;
  border-radius: 8px;
  border: 1px solid #32353b;
  overflow: hidden;
  
  &:focus-within {
    border-color: #5865f2;
  }
`;

const TextArea = styled.textarea`
  width: 100%;
  background: transparent;
  border: none;
  outline: none;
  color: #dcddde;
  font-size: 0.9rem;
  line-height: 1.375;
  padding: 0.75rem 3rem 0.75rem 1rem;
  resize: none;
  min-height: 44px;
  max-height: 200px;
  font-family: inherit;
  
  &::placeholder {
    color: #72767d;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
  
  &::-webkit-scrollbar {
    width: 8px;
  }
  
  &::-webkit-scrollbar-track {
    background: transparent;
  }
  
  &::-webkit-scrollbar-thumb {
    background-color: #202225;
    border-radius: 4px;
  }
`;

const SendButton = styled.button`
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #b9bbbe;
  cursor: pointer;
  padding: 0.25rem;
  border-radius: 4px;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  
  &:hover:not(:disabled) {
    background-color: #5865f2;
    color: #ffffff;
  }
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

const MentionDropdown = styled.div`
  position: absolute;
  bottom: 100%;
  left: 0;
  right: 0;
  background-color: #2f3136;
  border: 1px solid #202225;
  border-radius: 8px 8px 0 0;
  max-height: 200px;
  overflow-y: auto;
  z-index: 1000;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.3);
`;

const MentionItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  cursor: pointer;
  background-color: ${props => props.isSelected ? '#5865f2' : 'transparent'};
  color: ${props => props.isSelected ? '#ffffff' : '#dcddde'};
  
  &:hover {
    background-color: ${props => props.isSelected ? '#5865f2' : '#40444b'};
  }
`;

const MentionAvatar = styled.span`
  font-size: 1.1rem;
`;

const MentionInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const MentionName = styled.span`
  font-weight: 600;
  font-size: 0.9rem;
`;

const MentionStatus = styled.span`
  font-size: 0.75rem;
  color: ${props => props.isSelected ? 'rgba(255, 255, 255, 0.7)' : '#8e9297'};
`;

const MessageInput = ({ onSendMessage, onTyping, users, currentChannel }) => {
  const [message, setMessage] = useState('');
  const [showMentions, setShowMentions] = useState(false);
  const [mentionFilter, setMentionFilter] = useState('');
  const [selectedMentionIndex, setSelectedMentionIndex] = useState(0);
  const [mentionStartPos, setMentionStartPos] = useState(-1);
  const [isSending, setIsSending] = useState(false);
  const textAreaRef = useRef(null);

  useEffect(() => {
    adjustTextAreaHeight();
  }, [message]);

  const adjustTextAreaHeight = () => {
    const textArea = textAreaRef.current;
    if (textArea) {
      textArea.style.height = 'auto';
      textArea.style.height = `${Math.min(textArea.scrollHeight, 200)}px`;
    }
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    
    setMessage(value);
    onTyping?.();

    // 检查是否输入了@符号
    const lastAtIndex = value.lastIndexOf('@', cursorPos - 1);
    
    if (lastAtIndex !== -1) {
      const textAfterAt = value.slice(lastAtIndex + 1, cursorPos);
      const hasSpaceAfterAt = textAfterAt.includes(' ');
      
      if (!hasSpaceAfterAt) {
        setMentionFilter(textAfterAt.toLowerCase());
        setMentionStartPos(lastAtIndex);
        setShowMentions(true);
        setSelectedMentionIndex(0);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }
  };

  const handleKeyDown = async (e) => {
    if (showMentions) {
      const filteredUsers = getFilteredUsers();
      
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedMentionIndex(prev => 
          prev < filteredUsers.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedMentionIndex(prev => 
          prev > 0 ? prev - 1 : filteredUsers.length - 1
        );
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (filteredUsers[selectedMentionIndex]) {
          selectMention(filteredUsers[selectedMentionIndex]);
        }
      } else if (e.key === 'Escape') {
        setShowMentions(false);
      }
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      await handleSendMessage();
    }
  };

  const getFilteredUsers = () => {
    // 首先过滤出当前频道/群聊的成员，然后按名称过滤
    const channelMembers = currentChannel?.members 
      ? users.filter(user => currentChannel.members.includes(user.id))
      : users;
      
    return channelMembers.filter(user => 
      user.name.toLowerCase().includes(mentionFilter)
    );
  };

  const selectMention = (user) => {
    const beforeMention = message.slice(0, mentionStartPos);
    const afterMention = message.slice(textAreaRef.current.selectionStart);
    const newMessage = `${beforeMention}@${user.name} ${afterMention}`;
    
    setMessage(newMessage);
    setShowMentions(false);
    
    // 重新聚焦并设置光标位置
    setTimeout(() => {
      const newCursorPos = beforeMention.length + user.name.length + 2;
      textAreaRef.current.focus();
      textAreaRef.current.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const extractMentions = (text) => {
    const mentions = [];
    const mentionRegex = /@(\S+)/g;
    let match;
    
    while ((match = mentionRegex.exec(text)) !== null) {
      const mentionedName = match[1];
      const user = users.find(u => u.name === mentionedName);
      if (user) {
        mentions.push(user.id);
      }
    }
    
    return mentions;
  };

  const handleSendMessage = async () => {
    const trimmedMessage = message.trim();
    if (!trimmedMessage || isSending) return;
    
    setIsSending(true);
    
    try {
      const mentions = extractMentions(trimmedMessage);
      const success = await onSendMessage(trimmedMessage, mentions);
      
      // 只有在发送成功后才清空输入框
      if (success) {
        setMessage('');
      }
    } finally {
      setIsSending(false);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'online': return '在线';
      case 'away': return '离开';
      case 'busy': return '忙碌';
      default: return '离线';
    }
  };

  const filteredUsers = getFilteredUsers();

  return (
    <InputContainer>
      {showMentions && filteredUsers.length > 0 && (
        <MentionDropdown>
          {filteredUsers.map((user, index) => (
            <MentionItem
              key={user.id}
              isSelected={index === selectedMentionIndex}
              onClick={() => selectMention(user)}
            >
              <MentionAvatar>{user.avatar}</MentionAvatar>
              <MentionInfo>
                <MentionName>{user.name}</MentionName>
                <MentionStatus isSelected={index === selectedMentionIndex}>
                  {getStatusText(user.status)}
                </MentionStatus>
              </MentionInfo>
            </MentionItem>
          ))}
        </MentionDropdown>
      )}
      
      <InputWrapper>
        <TextArea
          ref={textAreaRef}
          value={message}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={isSending ? "发送中..." : `在 #${currentChannel?.name || '频道'} 中发送消息...`}
          maxLength={2000}
          disabled={isSending}
        />
        <SendButton 
          onClick={handleSendMessage}
          disabled={!message.trim() || isSending}
          title={isSending ? "发送中..." : "发送消息 (Enter)"}
        >
          {isSending ? '⏳' : '➤'}
        </SendButton>
      </InputWrapper>
    </InputContainer>
  );
};

export default MessageInput; 