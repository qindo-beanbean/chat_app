import React, { useState } from 'react';
import styled from 'styled-components';
import CreateChannelModal from './CreateChannelModal';
import CreateGroupModal from './CreateGroupModal';

const SidebarContainer = styled.div`
  width: 300px;
  height: 100vh;
  background-color: #2f3136;
  display: flex;
  flex-direction: column;
  border-right: 1px solid #202225;
`;

const Header = styled.div`
  padding: 1rem;
  background-color: #27292d;
  border-bottom: 1px solid #202225;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const ServerName = styled.h2`
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: #b9bbbe;
`;

const UserAvatar = styled.span`
  font-size: 1.2rem;
`;

const Section = styled.div`
  flex: 1;
  overflow-y: auto;
`;

const SectionHeader = styled.div`
  padding: 1rem 1rem 0.5rem;
  color: #8e9297;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const AddButton = styled.button`
  background: none;
  border: none;
  color: #8e9297;
  cursor: pointer;
  font-size: 1rem;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 3px;
  
  &:hover {
    background-color: #40444b;
    color: #dcddde;
  }
`;

const ChannelList = styled.div`
  padding: 0 0.5rem;
`;

const ChannelItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  margin: 0.125rem 0;
  border-radius: 4px;
  cursor: pointer;
  color: ${props => props.isActive ? '#ffffff' : '#8e9297'};
  background-color: ${props => props.isActive ? '#393c43' : 'transparent'};
  
  &:hover {
    color: #dcddde;
    background-color: ${props => props.isActive ? '#393c43' : '#34373c'};
  }
`;

const ChannelIcon = styled.span`
  margin-right: 0.5rem;
  font-size: 1rem;
`;

const ChannelName = styled.span`
  font-size: 0.9rem;
  font-weight: 500;
`;

const UserList = styled.div`
  padding: 0 0.5rem;
  max-height: 200px;
  overflow-y: auto;
`;

const UserItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.25rem 0.5rem;
  margin: 0.125rem 0;
  border-radius: 4px;
  font-size: 0.85rem;
`;

const UserStatus = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-left: auto;
  background-color: ${props => {
    switch (props.status) {
      case 'online': return '#3ba55c';
      case 'away': return '#faa61a';
      case 'busy': return '#ed4245';
      default: return '#747f8d';
    }
  }};
`;

const Sidebar = ({ 
  users, 
  channels, 
  currentChannel, 
  currentUser,
  onChannelSelect, 
  onCreateChannel,
  onCreateGroup 
}) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);

  const handleCreateChannel = (channelData) => {
    onCreateChannel(channelData);
    setShowCreateModal(false);
  };

  const handleCreateGroup = (groupData) => {
    onCreateGroup(groupData);
    setShowCreateGroupModal(false);
  };

  return (
    <SidebarContainer>
      <Header>
        <ServerName>我的聊天室</ServerName>
        <UserInfo>
          <UserAvatar>{currentUser?.avatar}</UserAvatar>
          {currentUser?.name}
        </UserInfo>
      </Header>
      
      <Section>
        <SectionHeader>
          文字频道
          <AddButton onClick={() => setShowCreateModal(true)}>
            +
          </AddButton>
        </SectionHeader>
        
        <ChannelList>
          {channels.filter(ch => ch.type === 'channel').map(channel => (
            <ChannelItem
              key={channel.id}
              isActive={currentChannel?.id === channel.id}
              onClick={() => onChannelSelect(channel)}
            >
              <ChannelIcon>#</ChannelIcon>
              <ChannelName>{channel.name}</ChannelName>
            </ChannelItem>
          ))}
        </ChannelList>
        
        <SectionHeader>
          群聊
          <AddButton onClick={() => setShowCreateGroupModal(true)}>
            +
          </AddButton>
        </SectionHeader>
        
        <ChannelList>
          {channels.filter(ch => ch.type === 'group').map(group => (
            <ChannelItem
              key={group.id}
              isActive={currentChannel?.id === group.id}
              onClick={() => onChannelSelect(group)}
            >
              <ChannelIcon>👥</ChannelIcon>
              <ChannelName>{group.name}</ChannelName>
            </ChannelItem>
          ))}
        </ChannelList>
        
        <SectionHeader>
          在线用户 — {users.filter(u => u.status === 'online').length}
        </SectionHeader>
        
        <UserList>
          {users.map(user => (
            <UserItem key={user.id}>
              <UserAvatar>{user.avatar}</UserAvatar>
              <span style={{ marginLeft: '0.5rem' }}>{user.name}</span>
              <UserStatus status={user.status} />
            </UserItem>
          ))}
        </UserList>
      </Section>
      
      {showCreateModal && (
        <CreateChannelModal
          users={users}
          onCreateChannel={handleCreateChannel}
          onClose={() => setShowCreateModal(false)}
        />
      )}
      
      {showCreateGroupModal && (
        <CreateGroupModal
          users={users.filter(u => u.id !== currentUser.id)}
          currentUser={currentUser}
          onCreateGroup={handleCreateGroup}
          onClose={() => setShowCreateGroupModal(false)}
        />
      )}
    </SidebarContainer>
  );
};

export default Sidebar; 