import React from 'react';
import styled from 'styled-components';

const LoginContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
`;

const LoginCard = styled.div`
  background: #2f3136;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  text-align: center;
  max-width: 400px;
  width: 100%;
`;

const Title = styled.h1`
  color: #ffffff;
  font-size: 2rem;
  margin-bottom: 0.5rem;
  font-weight: 600;
`;

const Subtitle = styled.p`
  color: #b9bbbe;
  margin-bottom: 2rem;
  font-size: 1rem;
`;

const UserGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const UserCard = styled.div`
  background: #36393f;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 1rem;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #5865f2;
    background: #40444b;
    transform: translateY(-2px);
  }
`;

const UserAvatar = styled.div`
  font-size: 2rem;
  margin-bottom: 0.5rem;
`;

const UserName = styled.div`
  color: #dcddde;
  font-weight: 500;
  font-size: 0.9rem;
`;

const StatusIndicator = styled.div`
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin: 0.5rem auto 0;
  background-color: ${props => {
    switch (props.status) {
      case 'online': return '#3ba55c';
      case 'away': return '#faa61a';
      case 'busy': return '#ed4245';
      default: return '#747f8d';
    }
  }};
`;

const UserLogin = ({ users, onUserSelect }) => {
  return (
    <LoginContainer>
      <LoginCard>
        <Title>欢迎来到聊天室</Title>
        <Subtitle>选择一个用户身份开始聊天</Subtitle>
        
        <UserGrid>
          {users.map(user => (
            <UserCard 
              key={user.id} 
              onClick={() => onUserSelect(user)}
            >
              <UserAvatar>{user.avatar}</UserAvatar>
              <UserName>{user.name}</UserName>
              <StatusIndicator status={user.status} />
            </UserCard>
          ))}
        </UserGrid>
      </LoginCard>
    </LoginContainer>
  );
};

export default UserLogin; 