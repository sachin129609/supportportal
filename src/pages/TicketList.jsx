import { useEffect, useState } from "react";
import API from "../services/api";

function TicketList() {

  const [tickets, setTickets] = useState([]);

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {

    try {

      const response = await API.get("/tickets/all");

      setTickets(response.data);

    } catch (error) {

      console.log(error);
    }
  };

  return (

    <div
      style={{
        backgroundColor: "white",
        padding: "25px",
        borderRadius: "12px",
        boxShadow: "0px 2px 10px rgba(0,0,0,0.1)"
      }}
    >

      <h2>All Tickets</h2>

      {
        tickets.length === 0 ? (

          <p>No Tickets Found</p>

        ) : (

          tickets.map((ticket) => (

            <div
              key={ticket.id}
              style={{
                border: "1px solid #ddd",
                borderLeft: "6px solid #2563eb",
                padding: "15px",
                marginBottom: "15px",
                borderRadius: "8px",
                backgroundColor: "#fafafa"
              }}
            >

              <h3>{ticket.title}</h3>

              <p>{ticket.description}</p>

              {/* USER */}
              <p>
                <strong>Created By:</strong>{" "}
                {ticket.raisedBy?.email}
              </p>

              {/* STATUS */}
              <div
                style={{
                  marginTop: "10px"
                }}
              >

                <span
                  style={{
                    backgroundColor:
                      ticket.status?.name === "OPEN"
                        ? "#facc15"
                        : "#22c55e",

                    color: "black",
                    padding: "5px 10px",
                    borderRadius: "20px",
                    fontSize: "14px",
                    fontWeight: "bold"
                  }}
                >
                  {ticket.status?.name}
                </span>

              </div>

            </div>
          ))
        )
      }

    </div>
  );
}

export default TicketList;