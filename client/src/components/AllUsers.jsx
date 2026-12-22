import { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableHead,
  TableCell,
  TableRow,
  TableBody,
  TableContainer,
  Paper,
  Button,
  Typography,
  Box,
  CircularProgress,
  styled,
} from "@mui/material";
import { Link } from "react-router-dom";
import { getUsers, deleteUser } from "../service/api";

const StyledTable = styled(Table)(({ theme }) => ({
  width: "100%",
  minWidth: "650px",
  [theme.breakpoints.down("sm")]: {
    minWidth: "600px",
  },
}));

const THead = styled(TableRow)(({ theme }) => ({
  "& > th": {
    fontSize: "20px",
    background: "#000000",
    color: "#ffffff",
    whiteSpace: "nowrap",
    [theme.breakpoints.down("sm")]: {
      fontSize: "15px",
      padding: "10px",
    },
  },
}));

const TRow = styled(TableRow)(({ theme }) => ({
  "& > td": {
    fontSize: "18px",
    [theme.breakpoints.down("sm")]: {
      fontSize: "14px",
      padding: "10px",
    },
  },
}));

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const getAllUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getUsers();
      if (!response?.data) return;
      setUsers(response.data);
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getAllUsers();
  }, [getAllUsers]);

  const deleteUserData = async (id) => {
    try {
      await deleteUser(id);
      await getAllUsers();
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to delete user.");
    }
  };

  return (
    <Box
      sx={{
        width: { xs: "95%", md: "90%" },
        margin: { xs: "24px auto 0 auto", md: "50px auto 0 auto" },
      }}
    >
      {error && (
        <Typography color="error" variant="body2" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}
      <TableContainer
        component={Paper}
        sx={{ overflowX: "auto", boxShadow: "none" }}
      >
        <StyledTable>
          <TableHead>
            <THead>
              <TableCell>Id</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell></TableCell>
            </THead>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: 1.5,
                    }}
                  >
                    <CircularProgress size={24} />
                    <Typography variant="body1">Loading users...</Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : users.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1">No users found.</Typography>
                </TableCell>
              </TableRow>
            ) : (
              users.map((user) => (
                <TRow key={user._id}>
                  <TableCell>{user._id}</TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell sx={{ whiteSpace: "nowrap" }}>
                    <Button
                      color="primary"
                      variant="contained"
                      size="small"
                      style={{ marginRight: 10 }}
                      component={Link}
                      to={`/edit/${user._id}`}
                    >
                      Edit
                    </Button>
                    <Button
                      color="secondary"
                      variant="contained"
                      size="small"
                      onClick={() => deleteUserData(user._id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TRow>
              ))
            )}
          </TableBody>
        </StyledTable>
      </TableContainer>
    </Box>
  );
};

export default AllUsers;
