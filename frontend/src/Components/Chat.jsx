import React, { useEffect, useRef, useState } from "react";
import { FiSend } from "react-icons/fi";
import { io } from "socket.io-client";
import { IoPeople } from "react-icons/io5";
import { useNavigate } from "react-router-dom";

const ChatDashboard = () => {
  const [contacts, setContacts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectUser, setSelectUser] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [searchBar, setSearchBar] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [messageDate, setMessageDate] = useState("");
  const [chatMessage, setChatMessage] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const lastDiv = useRef(null);
  const navigate = useNavigate();

  const socket = useRef(null);

  useEffect(() => {
    socket.current = io("http://localhost:5000");
    return () => socket.current.disconnect();
  }, []);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userChat"));
    if (userData) setCurrentUser(userData);

    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:5000/auth/getAllUsers");
        const data = await res.json();
        if (data.success) setContacts(data.data);
      } catch (err) {
        console.log(err.message);
      }
    };
    fetchUsers();
  }, []);

  useEffect(() => {
    if (currentUser && socket.current) {
      socket.current.emit("addUser", currentUser.userId);
    }
  }, [currentUser]);

  const handleSelectUser = (user, index) => {
    setSelectUser(user);
    setActiveIndex(index);
    showAllMessages(user);
  };

  const showAllMessages = async (id) => {
    const user = JSON.parse(localStorage.getItem("userChat"));
    try {
      const URL = `http://localhost:5000/chat/showAllMessages/${user.userId}/${id._id}`;
      const res = await fetch(URL);
      const { success, data } = await res.json();
      if (success) setChatMessage(data);
    } catch (err) {
      console.log(err.message);
    }
  };

  const handleSendMessage = async () => {
    if (!userMessage.trim()) return;
    if (!messageDate)
      setMessageDate(
        new Date().toLocaleDateString([], {
          hour: "2-digit",
          minute: "2-digit",
        })
      );

    try {
      const URL = "http://localhost:5000/chat/message";
      const response = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          senderId: currentUser.userId,
          receiverId: selectUser._id,
        }),
      });

      const { success } = await response.json();
      if (success) {
        socket.current.emit("sendMsg", {
          senderId: currentUser.userId,
          receiverId: selectUser._id,
          message: userMessage,
        });

        setChatMessage((prev) => [
          ...prev,
          { senderId: currentUser.userId, message: userMessage },
        ]);

        setUserMessage("");
      }
    } catch (err) {
      console.log(err.message);
    }
  };

  useEffect(() => {
    if (!socket.current) return;
    socket.current.on("shareMsg", (msg) => {
      setChatMessage((prev) => [...prev, msg]);
    });
  }, []);

  useEffect(() => {
    if (!socket.current) return;
    socket.current.on("onlineUsers", (users) => {
      setOnlineUsers(users);
    });
  }, []);

  useEffect(() => {
    lastDiv.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessage]);

  const handleLogout = () => {
    localStorage.removeItem("userChat");
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex bg-gray-100 font-sans">
      <div
        className="bg-[#111B21] text-white flex flex-col
        w-[100%] sm:w-[30%] md:w-[25%]
        h-full border-r border-gray-800"
      >
        <div className="p-4 border-b border-gray-800 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-green-400">Chats</h2>
          <IoPeople className="text-2xl hover:cursor-pointer" />
        </div>

        <div className="flex justify-center">
          <input
            type="search"
            placeholder="Search"
            value={searchBar}
            onChange={(e) => setSearchBar(e.target.value)}
            className="bg-white mb-2 mt-2 text-black rounded-lg w-[90%] px-2 py-1 text-md outline-none"
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts
            .filter((items) => items.username !== currentUser.username)
            .filter((items) =>
              items.username.toLowerCase().includes(searchBar.toLowerCase())
            )
            .map((user, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 hover:bg-[#202C33] cursor-pointer 
                 ${activeIndex === index ? "bg-[#202C33]" : ""}`}
                onClick={() => handleSelectUser(user, index)}
              >
                <div className="h-11 w-11 bg-blue-500 rounded-full flex justify-center items-center relative">
                  <p className="text-white font-bold">
                    {user.username.charAt(0).toUpperCase()}
                  </p>

                  {onlineUsers.includes(user._id) && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-[#111B21]"></span>
                  )}
                </div>

                <div>
                  <p className="font-medium">{user.username}</p>
                </div>
              </div>
            ))}
        </div>

        <div className="p-1 border-t border-gray-800 bg-[#111B21] shadow-sm">
          {contacts
            .filter((items) => items.username === currentUser.username)
            .map((items, index) => (
              <div
                key={index}
                className="p-2 flex justify-between items-center"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 bg-blue-500 rounded-full flex justify-center items-center">
                    <p className="text-white font-bold">
                      {items.username.charAt(0).toUpperCase()}
                    </p>
                  </div>
                  <p className="font-medium">{items.username}</p>
                </div>

                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white text-sm px-3 py-1 rounded-lg"
                >
                  Logout
                </button>
              </div>
            ))}
        </div>
      </div>

      <div className="flex-1 bg-cover bg-[url('https://i.pinimg.com/originals/e8/d9/4e/e8d94e1e8b6b530ad315e9385290141b.jpg')] flex flex-col">
        {!selectUser ? (
          <div className="flex-1 flex justify-center items-center text-white text-xl">
            Select a chat
          </div>
        ) : (
          <>
            <div className="h-15 bg-[#111B21] text-white border-b border-gray-700 flex justify-start items-center">
              <span className="bg-blue-500 textwhite font-semibold rounded-full p-2 w-10 text-center ml-2">
                {selectUser.username.charAt(0).toUpperCase()}
              </span>
              <span className="px-2">{selectUser.username}</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 md:px-10 text-white">
              {chatMessage.map((msg, idx) => (
                <div
                  key={idx}
                  className={`mb-2 ${
                    msg.senderId === currentUser.userId
                      ? "text-right"
                      : "text-left"
                  }`}
                >
                  <div
                    className={`px-4 py-2 mt-1 rounded-lg inline-block max-w-[30vw] break-words ${
                      msg.senderId === currentUser.userId
                        ? "bg-blue-500"
                        : "bg-gray-700"
                    }`}
                  >
                    <p>{msg.message}</p>
                    <p className="text-white text-end text-[0.700rem]">
                      {msg.time}
                    </p>
                  </div>
                </div>
              ))}
              <div ref={lastDiv} />
            </div>

            <div className="p-3 bg-[#111B21] flex gap-2">
              <input
                type="text"
                value={userMessage}
                onChange={(e) => setUserMessage(e.target.value)}
                placeholder="Type..."
                className="flex-1 px-4 py-2 rounded-lg text-white bg-[#1f2c33] outline-none"
              />
              <button
                onClick={handleSendMessage}
                className="bg-blue-500 px-4 py-2 rounded-lg text-white"
              >
                <FiSend />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default ChatDashboard;
