import React, { useEffect, useState } from "react";
import { FiSend } from "react-icons/fi";

const ChatDashboard = () => {
  const [contacts, setContacts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectUser, setSelectUser] = useState(false);
  const [activeIndex, setActiveIndex] = useState(null);
  const [searchBar, setSearchBar] = useState("");
  const [userMessage, setUserMessage] = useState("");
  const [chatMessage, setChatMessage] = useState([]);

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("userChat"));
    if (userData) setCurrentUser(userData);

    const fetchUsers = async () => {
      try {
        const res = await fetch("http://localhost:5000/auth/getAllUsers");
        const data = await res.json();
        if (data.success) {
          setContacts(data.data);
        }
      } catch (error) {
        console.log(error.message);
      }
    };
    fetchUsers();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("userChat");
    window.location.href = "/";
  };

  const handleSelectUser = (user, index) => {
    setSelectUser(user);
    setActiveIndex(index);
  };

  const handleSnedMessage = async (senderId) => {
    try {
      const URL = "http://localhost:5000/chat/message";
      const responce = await fetch(URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage,
          senderId: senderId[0]._id,
          receiverId: selectUser._id,
        }),
      });
      const { success, message } = await responce.json();
      if (success) setUserMessage("");
    } catch (error) {
      console.log(error.message);
    }
  };

  const showAllMessages = async (id) => {
    const user = JSON.parse(localStorage.getItem("userChat"));

    try {
      const URL = `http://localhost:5000/chat/showAllMessages/${user.userId}/${id._id}`;
      const responce = await fetch(URL, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      const { success, data } = await responce.json();
      if (success) {
        setChatMessage([data]);
      }
    } catch (error) {
      console.log(error.message);
    }
  };

  console.log(chatMessage);

  useEffect(() => {
    showAllMessages();
  }, []);

  return (
    <div className="h-screen flex bg-gray-100 font-sans">
      <div className="w-[25vw] bg-[#111B21] text-white flex flex-col justify-between shadow-lg">
        <div className="p-4 border-b-2 border-gray-800">
          <h2 className="text-xl font-semibold text-green-400">Chats</h2>
        </div>

        {/* SearchBar */}
        <div className="flex justify-center">
          <input
            type="search"
            placeholder="Search"
            value={searchBar}
            onChange={(e) => setSearchBar(e.target.value)}
            className="bg-white mb-2 mt-2 text-black rounded-lg w-[24vw] px-2 py-1 text-md outline-none"
          />
        </div>

        {/* All Users */}
        <div className="flex-1 overflow-y-auto">
          {contacts
            .filter((items) => items.username !== currentUser.username)
            .filter((items) => items.username.includes(searchBar))
            .map((user, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 hover:bg-[#202C33] cursor-pointer border-1 border-gray-800 ${
                  activeIndex === index ? "bg-[#202C33]" : ""
                }`}
                onClick={() => {
                  handleSelectUser(user, index);
                  showAllMessages(user);
                }}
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

        {/* LogIn User */}
        <div className="p-1 border-b h-16 border-t-2 border-gray-800 bg-[#111B21] shadow-sm flex justify-between items-center">
          {contacts
            .filter((items) => items.username === currentUser.username)
            .map((items, index) => (
              <div
                key={index}
                className="p-1 w-full flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 bg-blue-500 rounded-full flex justify-center items-center">
                    <p className="text-white font-bold">
                      {items.username.charAt(0).toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-white font-medium">{items.username}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="bg-red-500 hover:bg-red-600 text-white text-md px-4 py-1  rounded-lg transition-all"
                >
                  Logout
                </button>
              </div>
            ))}
        </div>
      </div>

      {/* Line border */}
      <div className="w-[0.100rem] h-screen bg-gray-800"></div>

      {/* right site */}
      <div className="w-[75vw] flex flex-col bg-[url('https://i.pinimg.com/originals/e8/d9/4e/e8d94e1e8b6b530ad315e9385290141b.jpg')] bg-cover">
        {selectUser.username && (
          <div className="p-1 border-b-2 border-gray-800 bg-[#111B21] shadow-sm flex justify-between items-center">
            {currentUser && (
              <div className="p-1 w-full flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 bg-blue-500 rounded-full flex justify-center items-center">
                    {selectUser.username && (
                      <p className="text-white font-bold">
                        {selectUser.username.charAt(0).toUpperCase()}
                      </p>
                    )}
                  </div>
                  <div>
                    {selectUser.username && (
                      <p className="text-lg text-white  font-medium">
                        {selectUser.username}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {selectUser === false ? (
          <div className="h-screen flex flex-col justify-center items-center">
            <p className="text-white text-center text-xl">
              👋 Select a contact to start chatting
            </p>
          </div>
        ) : (
          <div className="h-screen text-white overflow-hidden overflow-y-auto">
            {chatMessage.map((items, index) => {
              return (
                <div key={index}>
                  <div>
                    {items.map((msg, index) => {
                      return (
                        <div
                          key={index}
                          className={`mt-2 mb-2 ${
                            msg.senderId === currentUser.userId
                              ? "flex flex-col items-end"
                              : "flex flex-col items-start"
                          }`}
                        >
                          <div
                            className={`${
                              msg.senderId === currentUser.userId
                                ? "bg-blue-500 px-5 py-2 rounded-xl mr-5 mt-1"
                                : "bg-gray-600 px-5 py-2 rounded-xl ml-5 mt-1"
                            }`}
                          >
                            {msg.message}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {selectUser.username && (
          <div className="flex justify-center border p-2 bg-[#111B21] h-19 border-t-2 border-gray-800">
            <input
              type="text"
              value={userMessage}
              onChange={(e) => setUserMessage(e.target.value)}
              placeholder="Type message..."
              className="bg-white w-[55vw] py-2 px-5 rounded-l-xl outline-none"
            />
            <button
              className="text-white py-2 px-5 bg-blue-500 rounded-r-lg"
              onClick={() =>
                handleSnedMessage(
                  contacts.filter(
                    (items) => items.username === currentUser.username
                  )
                )
              }
            >
              <FiSend className="text-white text-xl" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatDashboard;
