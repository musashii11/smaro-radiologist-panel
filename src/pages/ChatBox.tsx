import React, { useState, useEffect } from "react";
import Layout from "../shared/Layout";
import searchIcon from "../assets/svg/searchMessages.svg";
import userImg from "../assets/images/unsplash_hh3ViD0r0Rc.png";
import classNames from "classnames";
import settingsIcon from "../assets/svg/settings.svg";
import { api } from "@/api/api";
import smileIcon from "../assets/svg/smile.svg";
import uploadIcon from "../assets/svg/paperclip.svg";
import micIcon from "../assets/svg/mic.svg";
import dotIcon from "../assets/svg/more-horizontal.svg";
import "./styles.css";
import useAuth from "../hooks/useAuth";

interface User {
  name: string;
  message: string;
}

const Messaging = () => {
  const [selectedUser, setSelectedUser] = useState<string>(Users[0].name);
  const [usersList, setUsersList] = useState<User[]>(Users);
  const [searchUser, setSearchUser] = useState<string>("");
  const token = useAuth();
  const handleUserClick = (user: string) => {
    setSelectedUser(user);
  };

  useEffect(() => {
    alert(usersList);
  }, [usersList]);

  const handleSearch = (value: string) => {
    setSearchUser(value);
    if (value.length === 0) {
      setUsersList(Users);
    } else {
      const response = Users.filter((item) =>
        item.name.toLowerCase().includes(value.toLowerCase()),
      );
      setUsersList(response);
    }
  };

  const getCategories = async () => {
    try {
      const { status: apiStatus, data: apiData } = await api.get(
        api.endpoints.message.categories,
        {},
      );
      if (apiStatus === 200) {
        const { statusCode, data } = apiData;
        if (statusCode === 200) {
          console.log(data);
        }
      }
    } catch (e) {
      console.log(e);
    }
  };

  useEffect(() => {
    getCategories();
  }, [token]);

  return (
    <Layout>
      <div className="p-4 pb-0">
        <div className="flex gap-x-2">
          <div className=" rounded-l-[12px] h-[calc(100vh-7rem)]  p-2 bg-white relative w-fit">
            <SearchInput value={searchUser} setValue={handleSearch} />
            <div className="mt-4 h-[calc(92vh-7rem)] overflow-y-auto custom-scrollbar pr-2">
              {usersList.map((user, i) => (
                <User
                  key={i}
                  selectedUser={selectedUser}
                  user={user.name}
                  message={user.message}
                  onClick={() => handleUserClick(user.name)}
                />
              ))}
            </div>
          </div>
          <div className="w-full">
            <ChatBox user={selectedUser} />
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Messaging;

const ChatBox = ({ user }: { user?: string }) => {
  return (
    <div className="w-full h-[calc(100vh-1rem)]    rounded-r-[12px]">
      <div className="flex items-center gap-x-3 sticky w-full bg-white top-0 h-10 py-10 pl-10">
        <div className="relative">
          <img className="w-12 h-12 rounded-full" src={userImg} alt="" />
          <span className="bottom-0 left-7 absolute  w-4 h-4 bg-green-400 border-2 border-white dark:border-gray-800 rounded-full"></span>
        </div>
        <h1 className="text-1xl font-bold">{user}</h1>
        <img src={settingsIcon} alt="" />
      </div>
      <div className="mt-2 h-[calc(100%-15rem)] overflow-y-auto custom-scrollbar pr-2">
        {user &&
          chatData[user].map((userData, index) => {
            if (userData.sender) {
              return (
                <SenderChat
                  key={index}
                  content={userData.content}
                  timestamp={userData.timeStamp}
                />
              );
            } else {
              return (
                <ReceiverChat
                  key={index}
                  content={userData.content}
                  timestamp={userData.timeStamp}
                />
              );
            }
          })}
      </div>
      <div className="flex items-center justify-between gap-x-4 px-10  bottom-5 left-0 right-0 pt-4">
        <div className="flex items-center w-full h-[3.063rem] px-5 gap-x-5 bg-[#E9E9E9] rounded-[40px]">
          <img src={smileIcon} alt="" />
          <input type="text" className="w-full !bg-inherit outline-none" />
        </div>
        <img src={micIcon} alt="" className="w-[1.5rem] cursor-pointer" />
        <img src={uploadIcon} alt="" className="w-[1.5rem] cursor-pointer" />
        <img src={dotIcon} alt="" className="w-[1.5rem] cursor-pointer" />
      </div>
    </div>
  );
};

interface ChatProps {
  content?: string;
  timestamp?: string;
}

const SenderChat: React.FC<ChatProps> = ({ content, timestamp }) => {
  return (
    <div className="w-full flex justify-between mt-8">
      <div />
      <div className="flex flex-col items-end">
        <p className="bg-gray-500 bg-opacity-20 p-3 mt-1 max-w-[50.063rem] rounded-tr-[20px] rounded-l-[20px] w-full text-[14px] font-semibold">
          {content}
        </p>
        <h1 className="text-[12px] font-normal mt-1">{timestamp}</h1>
      </div>
    </div>
  );
};

const ReceiverChat: React.FC<ChatProps> = ({ content, timestamp }) => {
  return (
    <div className="flex gap-x-4 mt-8 pl-3">
      <div>
        <img src={userImg} className="max-w-11" alt="" />
      </div>
      <div>
        <h1 className="text-[12px] font-normal">{timestamp}</h1>
        <p className="bg-[#0094FF33] bg-opacity-20 p-3 mt-1 max-w-[50.063rem] rounded-bl-[20px] rounded-r-[20px] w-full text-[14px] font-semibold">
          {content}
        </p>
      </div>
    </div>
  );
};

interface SearchInputProps {
  value: string;
  setValue: (value: string) => void;
}

const SearchInput: React.FC<SearchInputProps> = ({ value, setValue }) => {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
  };

  return (
    <div className="flex items-center justify-between w-[21.563rem]  bg-[#E9E9E9]  h-[3.25rem] rounded-[40px] px-5">
      <input
        placeholder="Persons, Chats"
        value={value}
        type="text"
        onChange={onChange}
        className="!bg-inherit text-black placeholder:text-black outline-none bg-none"
      />
      <img src={searchIcon} alt="" />
    </div>
  );
};

interface UserProps {
  user: string;
  message: string;
  onClick?: () => void;
  selectedUser?: string;
}

const User: React.FC<UserProps> = ({
  user,
  message,
  onClick,
  selectedUser,
}: UserProps) => {
  return (
    <div onClick={onClick}>
      <div
        className={classNames(
          "flex items-center justify-between gap-x-3  bg-opacity-20 p-3 mb-1 cursor-pointer rounded-2xl",
          selectedUser === user && "bg-[#0094FF33]",
        )}
      >
        <div className="flex items-center gap-x-2 w-full ">
          <img src={userImg} alt="" className="w-[2.5rem]" />
          <div className="flex flex-col w-full">
            <div className="flex flex-row items-center justify-between w-full">
              <h1 className="text-[14px] font-bold">{user}</h1>
              <h3 className="text-[12px] font-normal ml-4">11:04</h3>
            </div>

            <p className="text-sm">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Users = [
  {
    name: "Raul Fernandez",
    message: "You: Hey Wassup good....",
  },
  {
    name: "Alice Johnson",
    message: "Me: What's going on...",
  },
  {
    name: "Bob Smith",
    message: "You: Not coming today...",
  },
  {
    name: "Raul Fernandez",
    message: "You: Hey Wassup good....",
  },
  {
    name: "Alice Johnson",
    message: "Me: What's going on...",
  },
  {
    name: "Bob Smith",
    message: "You: Not coming today...",
  },
  {
    name: "Raul Fernandez",
    message: "You: Hey Wassup good....",
  },
  {
    name: "Alice Johnson",
    message: "Me: What's going on...",
  },
  {
    name: "Bob Smith",
    message: "You: Not coming today...",
  },
  {
    name: "Raul Fernandez",
    message: "You: Hey Wassup good....",
  },
  {
    name: "Alice Johnson",
    message: "Me: What's going on...",
  },
  {
    name: "Bob Smith",
    message: "You: Not coming today...",
  },
];

type ChatDataType = Record<
  string,
  {
    sender: boolean;
    content: string;
    timeStamp: string;
  }[]
>;

const chatData: ChatDataType = {
  "Raul Fernandez": [
    {
      sender: false,
      content: "Hii there!",
      timeStamp: "10:16",
    },
    {
      sender: true,
      content: "Hey! How are you?",
      timeStamp: "10:26",
    },
    {
      sender: false,
      content: "I am good, thanks! How about you?",
      timeStamp: "10:30",
    },
    {
      sender: false,
      content: "Hii there!",
      timeStamp: "10:16",
    },
    {
      sender: true,
      content: "Hey! How are you?",
      timeStamp: "10:26",
    },
    {
      sender: false,
      content: "I am good, thanks! How about you?",
      timeStamp: "10:30",
    },
    {
      sender: false,
      content: "Hii there!",
      timeStamp: "10:16",
    },
    {
      sender: true,
      content: "Hey! How are you?",
      timeStamp: "10:26",
    },
    {
      sender: false,
      content: "I am good, thanks! How about you?",
      timeStamp: "10:30",
    },
    // Add more messages for Raul if needed
  ],
  "Alice Johnson": [
    {
      sender: false,
      content: "Hello!",
      timeStamp: "11:30",
    },
    {
      sender: true,
      content: "Hi Alice! How's your day going?",
      timeStamp: "11:35",
    },
    {
      sender: false,
      content: "It's going well. Just working on some projects.",
      timeStamp: "11:40",
    },
    // Add more messages for Alice if needed
  ],
  "Bob Smith": [
    {
      sender: false,
      content: "Hey Bob!",
      timeStamp: "12:45",
    },
    {
      sender: true,
      content: "Hi there! What's up?",
      timeStamp: "12:50",
    },
    {
      sender: false,
      content: "Not much, just relaxing. How about you?",
      timeStamp: "12:55",
    },
    // Add more messages for Bob if needed
  ],
  "Eva Martinez": [
    {
      sender: true,
      content: "Hey Eva! How's it going?",
      timeStamp: "14:10",
    },
    {
      sender: false,
      content: "Hi! It's going great. Just finished a workout.",
      timeStamp: "14:15",
    },
    {
      sender: true,
      content: "That's awesome! I need to start working out too.",
      timeStamp: "14:20",
    },
    // Add more messages for Eva if needed
  ],
  // Add more users and their messages as needed
};
