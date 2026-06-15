import React, {
  useEffect,
  useState
} from "react";

import {
  Send,
  ArrowLeft,
  Paperclip
} from "lucide-react";

import {
  useNavigate,
  useParams
} from "react-router-dom";

import EmojiPicker
from "emoji-picker-react";
import { addNotification } from "../utils/notifications";

function ConversationPage() {

  const navigate =
    useNavigate();

  // =========================
  // TICKET ID
  // =========================

  const { id: ticketId } = useParams();
  const role = (localStorage.getItem("role") || "USER").toString().toUpperCase();
  const dashboardPath =
    role === "ADMIN"
      ? "/admin-dashboard"
      : role === "AGENT"
        ? "/agent-dashboard"
        : "/user-dashboard";

  // =========================
  // STATES
  // =========================

  const [message,
    setMessage] =
    useState("");

  const [messages,
    setMessages] =
    useState([]);

  const [showEmoji,
    setShowEmoji] =
    useState(false);

  const [file,
    setFile] =
    useState(null);

  const [editingIndex,
    setEditingIndex] =
    useState(null);

  const [editText,
    setEditText] =
    useState("");

  // =========================
  // LOAD OLD CHAT
  // =========================

  useEffect(() => {
    if (!ticketId) {
      setMessages([]);
      return;
    }

    const oldMessages =
      JSON.parse(
        localStorage.getItem(
          `chat_${ticketId}`
        )
      ) || [

        {
          sender: "USER",
          text:
            "Hello Admin, payment failed.",
          date: "27/05/2026",
          time: "09:30 AM"
        },

        {
          sender: "ADMIN",
          text:
            "We are checking your issue.",
          date: "27/05/2026",
          time: "09:32 AM"
        }

      ];

    setMessages(oldMessages);

  }, [ticketId]);

  // =========================
  // SEND MESSAGE
  // =========================

  const sendMessage = () => {
    if (!ticketId) return;

    if (!message && !file)
      return;

    const newMessage = {
      sender: role,
      text: message,
      fileName:
        file
          ? file.name
          : null,
      date:
        new Date()
          .toLocaleDateString(),
      time:
        new Date()
          .toLocaleTimeString()
    };

    const updatedMessages =
      [
        ...messages,
        newMessage
      ];

    setMessages(
      updatedMessages
    );

    localStorage.setItem(
      `chat_${ticketId}`,
      JSON.stringify(
        updatedMessages
      )
    );

    addNotification("message received", `New message sent in ticket #${ticketId}.`);

    setMessage("");

    setFile(null);

    setShowEmoji(false);
  };

  // =========================
  // DELETE
  // =========================

  const deleteMessage =
    (index) => {

      const updatedMessages =
        messages.filter(
          (_, i) =>
            i !== index
        );

      setMessages(
        updatedMessages
      );

      localStorage.setItem(
        `chat_${ticketId}`,
        JSON.stringify(
          updatedMessages
        )
      );

      if (
        editingIndex === index
      ) {

        setEditingIndex(
          null
        );

        setEditText("");
      }
    };

  // =========================
  // COPY
  // =========================

  const copyMessage =
    async (text) => {

      if (!text) return;

      try {

        await navigator
          .clipboard
          .writeText(text);

        alert(
          "Message copied"
        );

      } catch (error) {

        console.log(error);
      }
    };

  // =========================
  // CUT
  // =========================

  const cutMessage =
    async (index) => {

      await copyMessage(
        messages[index].text
      );

      deleteMessage(index);
    };

  // =========================
  // EDIT
  // =========================

  const editMessage =
    (index) => {

      setEditingIndex(
        index
      );

      setEditText(
        messages[index].text
      );
    };

  // =========================
  // SAVE EDIT
  // =========================

  const saveEdit = () => {

    if (
      editingIndex === null
    ) return;

    const updatedMessages =
      [...messages];

    updatedMessages[
      editingIndex
    ].text = editText;

    setMessages(
      updatedMessages
    );

    localStorage.setItem(
      `chat_${ticketId}`,
      JSON.stringify(
        updatedMessages
      )
    );

    setEditingIndex(
      null
    );

    setEditText("");
  };

  // =========================
  // CANCEL EDIT
  // =========================

  const cancelEdit =
    () => {

      setEditingIndex(
        null
      );

      setEditText("");
    };

  return (

    <div
      className="
        min-h-screen
        bg-slate-950
        text-white
        flex
        flex-col
      "
    >

      {/* HEADER */}

      <div
        className="
          flex
          items-center
          justify-between
          px-6
          py-4
          border-b
          border-slate-800
          bg-slate-900
        "
      >

        <div
          className="
            flex
            items-center
            gap-4
          "
        >

          {/* BACK */}

          <button
            onClick={() =>
              navigate(
                dashboardPath
              )
            }
            className="
              flex
              items-center
              gap-2
              bg-slate-800
              hover:bg-slate-700
              px-4
              py-2
              rounded-lg
            "
          >

            <ArrowLeft
              size={18}
            />

            Back

          </button>

          <div>

            <h1
              className="
                text-2xl
                font-bold
              "
            >
              Ticket Conversation
            </h1>

            <p
              className="
                text-slate-400
                text-sm
              "
            >
              Ticket ID:
              {" "}
              {ticketId}
            </p>

          </div>

        </div>

      </div>

      {/* CHAT */}

      {!ticketId ? (
        <div className="flex-1 p-10 flex items-center justify-center">
          <div className="bg-slate-900 p-10 rounded-3xl shadow-2xl w-full max-w-2xl text-center">
            <h2 className="text-3xl font-bold mb-4">
              Select a ticket to start chatting
            </h2>
            <p className="text-slate-400 mb-6">
              Open a conversation from the dashboard ticket list to view ticket-specific chat.
            </p>
            <button
              onClick={() => navigate(dashboardPath)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      ) : (
        <div
          className="
            flex-1
            overflow-y-auto
            p-6
            space-y-5
          "
        >

        {
          messages.map(
            (
              msg,
              index
            ) => (

              <div
                key={index}
                className={`
                  flex
                  ${
                    msg.sender ===
                    role
                      ? "justify-end"
                      : "justify-start"
                  }
                `}
              >

                <div
                  className={`
                    max-w-md
                    px-5
                    py-3
                    rounded-2xl
                    shadow-lg
                    ${
                      msg.sender ===
                      role
                        ? "bg-indigo-600"
                        : "bg-slate-800"
                    }
                  `}
                >

                  {/* SENDER */}

                  <div
                    className="
                      text-xs
                      font-bold
                      mb-1
                    "
                  >
                    {msg.sender}
                  </div>

                  {/* MESSAGE */}

                  {
                    editingIndex ===
                    index ? (

                      <div className="space-y-3">

                        <input
                          type="text"
                          value={
                            editText
                          }
                          onChange={(
                            e
                          ) =>
                            setEditText(
                              e.target
                                .value
                            )
                          }
                          className="
                            w-full
                            bg-slate-800
                            px-3
                            py-2
                            rounded-xl
                            outline-none
                          "
                        />

                        <div className="flex gap-3">

                          <button
                            onClick={
                              saveEdit
                            }
                            className="
                              text-green-300
                              text-sm
                            "
                          >
                            Save
                          </button>

                          <button
                            onClick={
                              cancelEdit
                            }
                            className="
                              text-red-300
                              text-sm
                            "
                          >
                            Cancel
                          </button>

                        </div>

                      </div>

                    ) : (

                      <div
                        className="
                          text-sm
                        "
                      >
                        {msg.text}
                      </div>
                    )
                  }

                  {/* FILE */}

                  {
                    msg.fileName && (

                      <div
                        className="
                          mt-3
                          text-blue-200
                          text-sm
                        "
                      >
                        📎
                        {" "}
                        {
                          msg.fileName
                        }
                      </div>
                    )
                  }

                  {/* DATE */}

                  <div
                    className="
                      text-[11px]
                      text-slate-300
                      mt-3
                    "
                  >

                    {msg.date}

                    {" • "}

                    {msg.time}

                  </div>

                  {/* ACTIONS */}

                  {
                    editingIndex !==
                    index && (

                      <div
                        className="
                          flex
                          gap-3
                          mt-3
                        "
                      >

                        <button
                          onClick={() =>
                            editMessage(
                              index
                            )
                          }
                          className="
                            text-yellow-300
                            text-xs
                          "
                        >
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            copyMessage(
                              msg.text
                            )
                          }
                          className="
                            text-cyan-300
                            text-xs
                          "
                        >
                          Copy
                        </button>

                        <button
                          onClick={() =>
                            cutMessage(
                              index
                            )
                          }
                          className="
                            text-orange-300
                            text-xs
                          "
                        >
                          Cut
                        </button>

                        <button
                          onClick={() =>
                            deleteMessage(
                              index
                            )
                          }
                          className="
                            text-red-300
                            text-xs
                          "
                        >
                          Delete
                        </button>

                      </div>
                    )
                  }

                </div>

              </div>
            )
          )
        }

      </div>
      )}

      {/* INPUT */}

      <div
        className="
          border-t
          border-slate-800
          p-5
          bg-slate-900
          relative
        "
      >

        {/* EMOJI */}

        {
          showEmoji && (

            <div
              className="
                absolute
                bottom-24
                left-5
              "
            >

              <EmojiPicker
                onEmojiClick={(
                  emoji
                ) =>
                  setMessage(
                    message +
                    emoji.emoji
                  )
                }
              />

            </div>
          )
        }

        {/* FILE */}

        {
          file && (

            <div
              className="
                text-sm
                text-slate-300
                mb-3
              "
            >
              📎
              {" "}
              {file.name}
            </div>
          )
        }

        {/* INPUT AREA */}

        <div
          className="
            flex
            items-center
            gap-3
          "
        >

          {/* EMOJI BTN */}

          <button
            onClick={() =>
              setShowEmoji(
                !showEmoji
              )
            }
            className="
              text-2xl
            "
          >
            😊
          </button>

          {/* FILE BTN */}

          <label
            className="
              cursor-pointer
            "
          >

            <Paperclip
              size={22}
            />

            <input
              type="file"
              hidden
              onChange={(
                e
              ) =>
                setFile(
                  e.target
                    .files[0]
                )
              }
            />

          </label>

          {/* INPUT */}

          <input
            type="text"
            placeholder="Type message..."
            value={message}
            onChange={(e) =>
              setMessage(
                e.target.value
              )
            }
            className="
              flex-1
              bg-slate-800
              border
              border-slate-700
              rounded-xl
              px-4
              py-3
              outline-none
            "
          />

          {/* SEND */}

          <button
            onClick={
              sendMessage
            }
            className="
              bg-indigo-600
              hover:bg-indigo-700
              p-3
              rounded-xl
            "
          >

            <Send
              size={20}
            />

          </button>

        </div>

      </div>

    </div>
  );
}

export default ConversationPage;
