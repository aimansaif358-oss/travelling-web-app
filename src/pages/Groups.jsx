import AdminHeader from '../components/AdminHeader'
import { CiSearch } from "react-icons/ci";
import { RiDeleteBinLine } from "react-icons/ri";
import { FiEdit2, FiEye } from "react-icons/fi";
import React, { useEffect, useState } from "react";
import { supabase } from "../supabase";
import { useSelector } from "react-redux";

function Groups() {
  const [groupsData, setGroupsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showView, setShowView] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const reduxUser = useSelector((state) => state.home.user);

  console.log("REDUX USER:", reduxUser);

  const fetchGroups = async () => {
    setLoading(true);

    // Fetch Groups with Trip Name
    const { data: groups, error: groupError } = await supabase
      .from("groups")
      .select(`
      group_id,
      group_name,
      created_by,
      trip_id,
      created_at,
      is_trip_chat,
      trip:trip!groups_trip_id_fkey (
        trip_name
      )
    `)
      .order("created_at", { ascending: false });

    if (groupError) {
      console.log("GROUP ERROR:", groupError);
      setLoading(false);
      return;
    }


    const { data: usersData, error: userError } =
      await supabase.functions.invoke("getUsers");

    if (userError) {
      console.log("USERS ERROR:", userError);
    }

    const users = usersData?.users || [];

    console.log("USERS FROM EDGE FUNCTION:", users);
    console.log("GROUP CREATORS:", groups?.map(g => g.created_by));

    // Match group creator with Auth user ID
    const finalGroups = (groups || []).map((group) => {
      const user = users.find(
        (u) => u.id === group.created_by
      );

      return {
        ...group,
        trip_name: group.trip?.trip_name || "No Trip",
        user_name:
          user?.user_metadata?.full_name ||
          user?.user_metadata?.name ||
          user?.email ||
          "Unknown User",
      };
    });

    console.log("FINAL GROUPS:", finalGroups);

    setGroupsData(finalGroups);
    setLoading(false);

  };

  const filteredGroups = groupsData.filter((item) => {
    const search = searchTerm.toLowerCase();

    return (
      item.group_name?.toLowerCase().includes(search) ||
      item.trip_name?.toLowerCase().includes(search) ||
      item.user_name?.toLowerCase().includes(search)
    );
  });
  useEffect(() => {
    fetchGroups();
  }, []);

  const deleteGroup = async (id) => {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this group?"
    );

    if (!confirmDelete) return;


    const { error } = await supabase
      .from("groups")
      .delete()
      // .eq("id", id);
      .eq("group_id", id);


    if (error) {
      console.log("DELETE ERROR:", error);
    }
    else {
      alert("Group Deleted Successfully");
      fetchGroups();
    }

  };

  const viewGroup = (group) => {

    setSelectedGroup(group);
    setShowView(true);

  };

  const editGroup = (group) => {

    setSelectedGroup(group);
    setShowEdit(true);

  };

  return (
    <div>
      {showView && selectedGroup && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
          <div
            style={{
              background: "white",
              padding: "25px",
              borderRadius: "15px",
              width: "350px"
            }}
          >

            <h2>Group Details</h2>

            <p>
              <b>Group Name:</b> {selectedGroup.group_name}
            </p>

            <p>
              <b>Created By:</b> {selectedGroup.user_name}
            </p>
            <button
              onClick={() => setShowView(false)}
              style={{
                background: "#6C4E49",
                color: "white",
                border: "none",
                padding: "8px 15px",
                borderRadius: "8px"
              }}
            >
              Close
            </button>

          </div>
        </div>
      )}
      <AdminHeader />
      <div
        style={{
          marginTop: "55px",
          paddingLeft: "20px",
          paddingRight: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "30px"
        }}>
        <div style={{
          paddingTop: "30px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          {/* Left Side */}
          <div style={{
            display: "flex",
            flexDirection: "column",
            gap: "5px"
          }}>
            <p style={{
              fontWeight: "600",
              fontSize: "24px",
              margin: "0px"
            }}>Groups</p>
            <p style={{
              color: "gray",
              fontSize: "13px",
              margin: "0px"
            }}>Manage travel groups</p>
          </div>

        </div>
        <div style={{
          background: "white",
          padding: "20px",
          borderRadius: "15px",
          boxShadow: "0px 2px 10px rgba(0,0,0,0.1)",
          marginBottom: "30px"
        }}>
          {/* Header */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <h1 style={{
              fontSize: "16px",
              marginBottom: "10px",
              color: "gray"
            }}>All Groups</h1>
            {/* Search Box */}
            <div style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(9,48,86,0.05)",
              borderRadius: "10px",
              paddingTop: "5px",
              paddingBottom: "5px",
              paddingLeft: "10px",
              paddingRight: "10px"
            }}>
              <CiSearch
                style={{
                  marginRight: "10px",
                  color: "gray"
                }} />
              <input
                type="text"
                placeholder="Search Groups..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  outline: "none",
                  border: "none",
                  background: "transparent",
                  color: "gray"
                }}
              />
            </div>
          </div>
          {/* Table */}
          <div style={{
            marginTop: "20px",
            marginBottom: "20px"
          }}>
            <table style={{
              width: "100%",
              textAlign: "left",
              borderCollapse: "collapse"
            }}>
              {/* Table Head */}
              <thead>
                <tr style={{ color: "#4e4d4d" }}>
                  <th
                    style={{
                      fontWeight: "600",
                      paddingTop: "10px",
                      paddingBottom: "10px",
                      paddingLeft: "20px"
                    }}>Group Name
                  </th>
                  <th style={{ fontWeight: "600" }}>Trip Name </th>
                  <th style={{ fontWeight: "600" }}>User Name</th>
                  <th style={{ fontWeight: "600" }}>Created Date </th>
                  <th style={{
                    fontWeight: "600",
                    textAlign: "center",
                    paddingRight: "20px"
                  }}>Actions</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>
                      Loading groups...
                    </td>
                  </tr>
                ) : filteredGroups.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", padding: "20px" }}>
                      No Groups Found
                    </td>
                  </tr>
                ) : (
                  filteredGroups.map((item) => (
                    <tr key={item.group_id} style={{ borderTop: "1px solid #f3f4f6" }}>
                      <td style={{ padding: "10px 20px" }}>
                        {item.group_name || "No Name"}
                      </td>

                      <td>{item.trip_name || "No Trip"}</td>



                      <td>{item.user_name || "Unknown User"}</td>

                      <td>
                        {item.created_at
                          ? new Date(item.created_at).toLocaleDateString()
                          : "No Date"}
                      </td>

                      <td>

                        <td style={{
                          padding: "10px 20px",
                          textAlign: "center"
                        }}>
                          <div style={{
                            display: "flex",
                            justifyContent: "flex-end",
                            alignItems: "right",
                            gap: "12px"
                          }}>
                            <FiEye
                              title="View Group"
                              style={{
                                cursor: "pointer",
                                fontSize: "16px",
                                color: "#6C4E49"
                              }}
                              onClick={() => viewGroup(item)}
                            />

                            <FiEdit2
                              title="Edit Group"
                              style={{
                                cursor: "pointer",
                                fontSize: "16px",
                                color: "#2563eb"
                              }}
                              onClick={() => editGroup(item)}
                            />

                            <RiDeleteBinLine
                              title="Delete Group"
                              style={{
                                cursor: "pointer",
                                fontSize: "16px",
                                color: "#EF4444"
                              }}
                              onClick={() => deleteGroup(item.group_id)}
                            />
                          </div>
                        </td>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Groups