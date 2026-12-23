import { useState, useEffect, useCallback, useMemo } from "react";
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
  TextField,
  MenuItem,
  InputAdornment,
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

const normalizePhoneDigits = (value = "") =>
  String(value)
    .replace(/[\s\-()]/g, "")
    .toLowerCase();

const formatAddedAt = (createdAt) => {
  if (!createdAt) return "—";
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getTimestampMs = (user) => {
  if (user?.createdAt) {
    const parsed = new Date(user.createdAt).getTime();
    if (!Number.isNaN(parsed)) return parsed;
  }
  if (typeof user?._id === "string" && user._id.length >= 8) {
    const seconds = parseInt(user._id.slice(0, 8), 16);
    if (!Number.isNaN(seconds)) return seconds * 1000;
  }
  return 0;
};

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
    fontSize: "12.5px",
    fontWeight: 600,
    background: "#000000",
    color: "#ffffff",
    padding: "10px 5px",
    overflowWrap: "anywhere",
    [theme.breakpoints.up("sm")]: {
      fontSize: "16px",
      padding: "14px 16px",
      whiteSpace: "nowrap",
      overflowWrap: "normal",
    },
    [theme.breakpoints.up("md")]: {
      fontSize: "18px",
    },
  },
}));

const TRow = styled(TableRow)(({ theme }) => ({
  "& > td": {
    fontSize: "12px",
    padding: "10px 5px",
    overflowWrap: "anywhere",
    verticalAlign: "middle",
    [theme.breakpoints.up("sm")]: {
      fontSize: "15px",
      padding: "14px 16px",
      overflowWrap: "normal",
    },
    [theme.breakpoints.up("md")]: {
      fontSize: "17px",
    },
  },
}));

const AllUsers = () => {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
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

  const visibleUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const normalizedPhoneQuery = normalizePhoneDigits(query);

    const filtered = query
      ? users.filter((user) => {
          const idMatch = String(user._id || "")
            .toLowerCase()
            .includes(query);
          const nameMatch = String(user.name || "")
            .toLowerCase()
            .includes(query);
          const usernameMatch = String(user.username || "")
            .toLowerCase()
            .includes(query);
          const emailMatch = String(user.email || "")
            .toLowerCase()
            .includes(query);
          const rawPhoneMatch = String(user.phone || "")
            .toLowerCase()
            .includes(query);
          const normalizedPhoneMatch =
            normalizedPhoneQuery.length > 0 &&
            normalizePhoneDigits(user.phone || "").includes(
              normalizedPhoneQuery,
            );

          return (
            idMatch ||
            nameMatch ||
            usernameMatch ||
            emailMatch ||
            rawPhoneMatch ||
            normalizedPhoneMatch
          );
        })
      : [...users];

    if (sortBy === "oldest") {
      return filtered.sort((a, b) => getTimestampMs(a) - getTimestampMs(b));
    }

    if (sortBy === "name-asc") {
      return filtered.sort((a, b) =>
        String(a.name || "").localeCompare(String(b.name || ""), undefined, {
          sensitivity: "base",
        }),
      );
    }

    if (sortBy === "name-desc") {
      return filtered.sort((a, b) =>
        String(b.name || "").localeCompare(String(a.name || ""), undefined, {
          sensitivity: "base",
        }),
      );
    }

    return filtered.sort((a, b) => getTimestampMs(b) - getTimestampMs(a));
  }, [users, searchQuery, sortBy]);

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
  const hasActiveSearch = searchQuery.trim().length > 0;

  const clearAdornment = searchQuery ? (
    <InputAdornment position="end">
      <Button
        type="button"
        size="small"
        aria-label="Clear search"
        onClick={() => setSearchQuery("")}
        sx={{
          minWidth: "24px",
          width: "24px",
          height: "24px",
          p: 0,
          borderRadius: "50%",
          fontSize: "18px",
          lineHeight: 1,
          color: "#333333",
        }}
      >
        ×
      </Button>
    </InputAdornment>
  ) : null;

  return (
    <Box
      sx={{
        width: { xs: "96%", md: "90%" },
        maxWidth: "100%",
        overflowX: "clip",
        margin: { xs: "16px auto 0 auto", md: "50px auto 0 auto" },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            gap: 1.5,
            flex: 1,
            maxWidth: { sm: "620px" },
          }}
        >
          <TextField
            size="small"
            placeholder="Search by name, email, phone, or ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            disabled={loading}
            sx={{ flex: 1, backgroundColor: "#ffffff" }}
            InputProps={{ endAdornment: clearAdornment }}
            slotProps={{ input: { endAdornment: clearAdornment } }}
          />

          <TextField
            select
            size="small"
            label="Arrange by"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            disabled={loading}
            sx={{
              minWidth: { xs: "100%", sm: "175px" },
              backgroundColor: "#ffffff",
            }}
          >
            <MenuItem value="newest">Newest Added</MenuItem>
            <MenuItem value="oldest">Oldest Added</MenuItem>
            <MenuItem value="name-asc">Name (A → Z)</MenuItem>
            <MenuItem value="name-desc">Name (Z → A)</MenuItem>
          </TextField>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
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
          maxWidth: "100%",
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
              <TableCell sx={{ width: { xs: "36%", sm: "auto" } }}>
                Name
              </TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                Username
              </TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                Email
              </TableCell>
              <TableCell sx={{ width: { xs: "36%", sm: "auto" } }}>
                Phone
              </TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                Added At
              </TableCell>
              <TableCell sx={{ width: { xs: "28%", sm: "auto" } }}>
                Actions
              </TableCell>
            </THead>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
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
            ) : visibleUsers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                  <Typography variant="body1">
                    {hasActiveSearch
                      ? "No matching users found."
                      : "No users found."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              visibleUsers.map((user) => (
                <TRow key={user._id}>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {user._id}
                  </TableCell>
                  <TableCell sx={{ width: { xs: "36%", sm: "auto" } }}>
                    {user.name}
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {user.username}
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {user.email}
                  </TableCell>
                  <TableCell sx={{ width: { xs: "36%", sm: "auto" } }}>
                    {user.phone}
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {formatAddedAt(user.createdAt)}
                  </TableCell>
                  <TableCell
                    sx={{
                      whiteSpace: { xs: "normal", sm: "nowrap" },
                      width: { xs: "28%", sm: "auto" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 0.6,
                        alignItems: "stretch",
                        [(theme) => theme.breakpoints.up("sm")]: {
                          flexDirection: "row",
                          gap: 0.75,
                          alignItems: "center",
                        },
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
                          width: { xs: "100%", sm: "auto" },
                          px: { xs: 0.75, sm: 1.5 },
                          py: { xs: 0.3, sm: 0.5 },
                          fontSize: { xs: "10.5px", sm: "13px" },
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
                          width: { xs: "100%", sm: "auto" },
                          px: { xs: 0.75, sm: 1.5 },
                          py: { xs: 0.3, sm: 0.5 },
                          fontSize: { xs: "10.5px", sm: "13px" },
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
              ? hasActiveSearch
                ? `A search filter is active (${visibleUsers.length} shown). This will permanently delete ALL ${users.length} users from the database and cannot be undone.`
                : "Are you sure you want to delete all users from the database? This action cannot be undone."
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
