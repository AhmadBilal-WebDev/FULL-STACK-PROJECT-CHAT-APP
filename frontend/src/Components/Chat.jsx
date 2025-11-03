import React, { useEffect, useRef, useState } from "react";
import { FiSend } from "react-icons/fi";
import { io } from "socket.io-client";

const ChatDashboard = () => {
  const [contacts, setContacts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectUser, setSelectUser] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [searchBar, setSearchBar] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [chatMessage, setChatMessage] = useState([]);
  const lastDiv = useRef(null);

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
    lastDiv.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessage]);

  const handleLogout = () => {
    localStorage.removeItem("userChat");
    window.location.href = "/";
  };

  return (
    <div className="h-screen flex bg-gray-100 font-sans">

      {/* ✅ LEFT SIDEBAR (RESPONSIVE) */}
      <div className="
        bg-[#111B21] text-white flex flex-col
        w-[100%] sm:w-[30%] md:w-[25%]
        h-full border-r border-gray-800
      ">
        <div className="p-4 border-b border-gray-800">
          <h2 className="text-xl font-semibold text-green-400">Chats</h2>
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
            .filter((items) => items.username.includes(searchBar))
            .map((user, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 hover:bg-[#202C33] cursor-pointer 
                 ${activeIndex === index ? "bg-[#202C33]" : ""}`}
                onClick={() => handleSelectUser(user, index)}
              >
                <div className="h-11 w-11 bg-blue-500 rounded-full flex justify-center items-center">
                  <p className="text-white font-bold">
                    {user.username.charAt(0).toUpperCase()}
                  </p>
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
              <div key={index} className="p-2 flex justify-between items-center">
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

      {/* ✅ RIGHT CHAT SECTION */}
      <div className="
        flex-1 bg-cover
        bg-[url('https://i.pinimg.com/originals/e8/d9/4e/e8d94e1e8b6b530ad315e9385290141b.jpg')]
        flex flex-col
      ">
        {!selectUser ? (
          <div className="flex-1 flex justify-center items-center text-white text-xl">
            Select a chat
          </div>
        ) : (
          <>
            <div className="p-4 bg-[#111B21] text-white border-b border-gray-700">
              {selectUser.username}
            </div>

            <div className="flex-1 overflow-y-auto p-4 text-white">
              {chatMessage.map((msg, idx) => (
                <div
                  key={idx}
                  className={`mb-2 ${
                    msg.senderId === currentUser.userId ? "text-right" : "text-left"
                  }`}
                >
                  <span
                    className={`px-4 py-2 rounded-lg inline-block ${
                      msg.senderId === currentUser.userId
                        ? "bg-blue-500"
                        : "bg-gray-700"
                    }`}
                  >
                    {msg.message}
                  </span>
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
