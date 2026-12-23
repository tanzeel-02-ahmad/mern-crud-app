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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Snackbar,
  Alert,
  styled,
} from "@mui/material";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getUsers, deleteUser, deleteAllUsers } from "../service/api";

const StyledTable = styled(Table)(({ theme }) => ({
  width: "100%",
  tableLayout: "fixed",
  [theme.breakpoints.up("sm")]: {
    tableLayout: "auto",
    minWidth: "650px",
  },
}));

const THead = styled(TableRow)(({ theme }) => ({
  "& > th": {
    fontSize: "13px",
    fontWeight: 600,
    background: "#000000",
    color: "#ffffff",
    padding: "10px 6px",
    wordBreak: "break-word",
    [theme.breakpoints.up("sm")]: {
      fontSize: "16px",
      padding: "14px 16px",
      whiteSpace: "nowrap",
    },
    [theme.breakpoints.up("md")]: {
      fontSize: "18px",
    },
  },
}));

const TRow = styled(TableRow)(({ theme }) => ({
  "& > td": {
    fontSize: "12.5px",
    padding: "10px 6px",
    wordBreak: "break-word",
    [theme.breakpoints.up("sm")]: {
      fontSize: "15px",
      padding: "14px 16px",
      wordBreak: "normal",
    },
    [theme.breakpoints.up("md")]: {
      fontSize: "17px",
    },
  },
}));

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [error, setError] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    if (location.state?.toast) {
      setToastMessage(location.state.toast);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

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

  const handleOpenSingleDelete = (user) => {
    setDeleteTarget({ type: "single", user });
  };

  const handleOpenDeleteAll = () => {
    setDeleteTarget({ type: "all" });
  };

  const handleCloseDialog = () => {
    if (deleting) return;
    setDeleteTarget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.type === "all") {
        const res = await deleteAllUsers();
        const count = res?.data?.deletedCount ?? users.length;
        setUsers([]);
        setToastMessage(
          `Deleted ${count} ${count === 1 ? "user" : "users"} successfully.`,
        );
      } else if (deleteTarget.type === "single") {
        const targetId = deleteTarget.user._id;
        const targetName = deleteTarget.user.name || "User";
        await deleteUser(targetId);
        setUsers((prev) => prev.filter((item) => item._id !== targetId));
        setToastMessage(`${targetName} deleted successfully.`);
      }
      setError("");
      setDeleteTarget(null);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          (deleteTarget.type === "all"
            ? "Failed to delete all users."
            : "Failed to delete user."),
      );
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const isAllDelete = deleteTarget?.type === "all";

  return (
    <Box
      sx={{
        width: { xs: "96%", md: "90%" },
        margin: { xs: "20px auto 0 auto", md: "50px auto 0 auto" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          mb: 2,
        }}
      >
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={handleOpenDeleteAll}
          disabled={loading || deleting || users.length === 0}
        >
          {deleting && isAllDelete ? "Deleting All..." : "Delete All Users"}
        </Button>
      </Box>

      {error && (
        <Typography color="error" variant="body2" sx={{ mb: 2 }}>
          {error}
        </Typography>
      )}

      <TableContainer
        component={Paper}
        sx={{
          width: "100%",
          overflowX: { xs: "hidden", sm: "auto" },
          boxShadow: "none",
        }}
      >
        <StyledTable>
          <TableHead>
            <THead>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                Id
              </TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Username</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell sx={{ width: { xs: "76px", sm: "auto" } }}>
                Actions
              </TableCell>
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
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {user._id}
                  </TableCell>
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell
                    sx={{
                      whiteSpace: { xs: "normal", sm: "nowrap" },
                      width: { xs: "76px", sm: "auto" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        gap: 0.75,
                        alignItems: { xs: "stretch", sm: "center" },
                      }}
                    >
                      <Button
                        color="primary"
                        variant="contained"
                        size="small"
                        component={Link}
                        to={`/edit/${user._id}`}
                        sx={{
                          minWidth: 0,
                          px: { xs: 1, sm: 1.5 },
                          py: { xs: 0.35, sm: 0.5 },
                          fontSize: { xs: "11px", sm: "13px" },
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        color="error"
                        variant="contained"
                        size="small"
                        disabled={deleting}
                        onClick={() => handleOpenSingleDelete(user)}
                        sx={{
                          minWidth: 0,
                          px: { xs: 1, sm: 1.5 },
                          py: { xs: 0.35, sm: 0.5 },
                          fontSize: { xs: "11px", sm: "13px" },
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </TableCell>
                </TRow>
              ))
            )}
          </TableBody>
        </StyledTable>
      </TableContainer>

      <Dialog
        open={Boolean(deleteTarget)}
        onClose={handleCloseDialog}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: { borderRadius: 2, p: 1 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>
          {isAllDelete ? "Delete All Users?" : "Delete User?"}
        </DialogTitle>
        <DialogContent>
          <DialogContentText>
            {isAllDelete
              ? "Are you sure you want to delete all users from the database? This action cannot be undone."
              : `Are you sure you want to delete "${deleteTarget?.user?.name || "this user"}"? This action cannot be undone.`}
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            onClick={handleCloseDialog}
            disabled={deleting}
            color="inherit"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={deleting}
            variant="contained"
            color="error"
          >
            {deleting ? "Deleting..." : isAllDelete ? "Delete All" : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={Boolean(toastMessage)}
        autoHideDuration={3000}
        onClose={() => setToastMessage("")}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={() => setToastMessage("")}
          severity="success"
          variant="filled"
          sx={{ width: "100%" }}
        >
          {toastMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AllUsers;
