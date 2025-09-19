import React, { useState } from 'react';
import styled from 'styled-components';

const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background-color: #36393f;
  border-radius: 8px;
  padding: 2rem;
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  overflow-y: auto;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
`;

const ModalTitle = styled.h2`
  color: #ffffff;
  font-size: 1.3rem;
  font-weight: 600;
  margin: 0;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #b9bbbe;
  font-size: 1.5rem;
  cursor: pointer;
  padding: 0;
  
  &:hover {
    color: #ffffff;
  }
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const Label = styled.label`
  color: #b9bbbe;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
`;

const Input = styled.input`
  background-color: #40444b;
  border: 1px solid #32353b;
  border-radius: 4px;
  color: #dcddde;
  padding: 0.75rem;
  font-size: 0.9rem;
  
  &:focus {
    outline: none;
    border-color: #5865f2;
  }
  
  &::placeholder {
    color: #72767d;
  }
`;

const MemberSection = styled.div`
  max-height: 250px;
  overflow-y: auto;
  border: 1px solid #32353b;
  border-radius: 4px;
  padding: 0.5rem;
  background-color: #40444b;
`;

const MemberItem = styled.div`
  display: flex;
  align-items: center;
  padding: 0.5rem;
  border-radius: 4px;
  cursor: pointer;
  
  &:hover {
    background-color: #34373c;
  }
`;

const Checkbox = styled.input`
  margin-right: 0.75rem;
  accent-color: #5865f2;
`;

const MemberInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
`;

const MemberAvatar = styled.span`
  font-size: 1.1rem;
`;

const MemberName = styled.span`
  color: #dcddde;
  font-size: 0.9rem;
`;

const MemberStatus = styled.span`
  font-size: 0.75rem;
  color: #8e9297;
  margin-left: auto;
`;

const SelectedCount = styled.div`
  color: #b9bbbe;
  font-size: 0.8rem;
  margin-top: 0.5rem;
  text-align: center;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.75rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
`;

const Button = styled.button`
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
`;

const CancelButton = styled(Button)`
  background-color: transparent;
  color: #b9bbbe;
  
  &:hover {
    background-color: #40444b;
  }
`;

const CreateButton = styled(Button)`
  background-color: #5865f2;
  color: #ffffff;
  
  &:hover {
    background-color: #4752c4;
  }
  
  &:disabled {
    background-color: #72767d;
    cursor: not-allowed;
  }
`;

const InfoText = styled.p`
  color: #8e9297;
  font-size: 0.85rem;
  margin: 0;
  line-height: 1.4;
`;

const CreateGroupModal = ({ users, currentUser, onCreateGroup, onClose }) => {
  const [groupName, setGroupName] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  const handleMemberToggle = (userId) => {
    setSelectedMembers(prev => 
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMembers.length === 0) return;
    
    onCreateGroup({
      name: groupName.trim() || null, // 如果没有输入名称，后端会自动生成
      members: selectedMembers
    });
  };

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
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

  const generatePreviewName = () => {
    if (selectedMembers.length === 0) return '';
    const memberNames = selectedMembers.map(memberId => {
      const user = users.find(u => u.id === memberId);
      return user ? user.name : '未知用户';
    });
    return `${currentUser.name}, ${memberNames.join(', ')}`;
  };

  return (
    <ModalOverlay onClick={handleOverlayClick}>
      <ModalContent>
        <ModalHeader>
          <ModalTitle>创建群聊</ModalTitle>
          <CloseButton onClick={onClose}>×</CloseButton>
        </ModalHeader>
        
        <InfoText>
          选择要邀请到群聊的用户。你可以自定义群聊名称，或者让系统自动生成。
        </InfoText>
        
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label>群聊名称 (可选)</Label>
            <Input
              type="text"
              placeholder="输入群聊名称，留空将自动生成"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              maxLength={50}
            />
            {selectedMembers.length > 0 && !groupName && (
              <div style={{ fontSize: '0.8rem', color: '#8e9297', marginTop: '0.25rem' }}>
                预览名称: {generatePreviewName()}
              </div>
            )}
          </FormGroup>
          
          <FormGroup>
            <Label>
              选择成员 
              {selectedMembers.length > 0 && (
                <span style={{ color: '#5865f2', fontWeight: 'normal' }}>
                  ({selectedMembers.length} 名已选择)
                </span>
              )}
            </Label>
            <MemberSection>
              {users.map(user => (
                <MemberItem 
                  key={user.id}
                  onClick={() => handleMemberToggle(user.id)}
                >
                  <Checkbox
                    type="checkbox"
                    checked={selectedMembers.includes(user.id)}
                    onChange={() => handleMemberToggle(user.id)}
                  />
                  <MemberInfo>
                    <MemberAvatar>{user.avatar}</MemberAvatar>
                    <MemberName>{user.name}</MemberName>
                    <MemberStatus>{getStatusText(user.status)}</MemberStatus>
                  </MemberInfo>
                </MemberItem>
              ))}
              
              {users.length === 0 && (
                <div style={{ 
                  padding: '2rem', 
                  textAlign: 'center', 
                  color: '#8e9297',
                  fontSize: '0.9rem'
                }}>
                  没有其他用户可以邀请
                </div>
              )}
            </MemberSection>
            
            {selectedMembers.length > 0 && (
              <SelectedCount>
                已选择 {selectedMembers.length} 名成员
              </SelectedCount>
            )}
          </FormGroup>
          
          <ButtonGroup>
            <CancelButton type="button" onClick={onClose}>
              取消
            </CancelButton>
            <CreateButton 
              type="submit" 
              disabled={selectedMembers.length === 0}
            >
              创建群聊
            </CreateButton>
          </ButtonGroup>
        </Form>
      </ModalContent>
    </ModalOverlay>
  );
};

export default CreateGroupModal; 