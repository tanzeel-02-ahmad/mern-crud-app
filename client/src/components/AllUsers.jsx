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

const PAGE_SIZE = 20;

const normalizePhoneDigits = (value = "") =>
  String(value).replace(/[^\d]/g, "").toLowerCase();

const getPhoneSearchVariants = (value = "") => {
  const digits = normalizePhoneDigits(value);
  if (!digits) return [];

  const variants = new Set([digits]);
  if (digits.startsWith("0092") && digits.length > 4) {
    variants.add(digits.slice(4));
    variants.add(`0${digits.slice(4)}`);
  } else if (digits.startsWith("92") && digits.length >= 11) {
    const localPart = digits.slice(2);
    variants.add(localPart);
    variants.add(`0${localPart}`);
  } else if (digits.startsWith("0") && digits.length >= 10) {
    const withoutZero = digits.slice(1);
    variants.add(withoutZero);
    variants.add(`92${withoutZero}`);
  }

  return Array.from(variants);
};

const phoneMatchesQuery = (phoneValue = "", queryDigits = "") => {
  if (!queryDigits) return false;
  const storedVariants = getPhoneSearchVariants(phoneValue);
  const queryVariants = getPhoneSearchVariants(queryDigits);

  return storedVariants.some((sv) =>
    queryVariants.some((qv) => sv.includes(qv)),
  );
};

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
    fontSize: "11px",
    fontWeight: 600,
    background: "#000000",
    color: "#ffffff",
    padding: "8px 4px",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
    [theme.breakpoints.up("sm")]: {
      fontSize: "16px",
      padding: "14px 16px",
      whiteSpace: "nowrap",
      wordBreak: "normal",
      overflowWrap: "normal",
    },
    [theme.breakpoints.up("md")]: {
      fontSize: "18px",
    },
  },
}));

const TRow = styled(TableRow)(({ theme }) => ({
  "& > td": {
    fontSize: "10.5px",
    padding: "8px 4px",
    wordBreak: "break-word",
    overflowWrap: "anywhere",
    [theme.breakpoints.up("sm")]: {
      fontSize: "15px",
      padding: "14px 16px",
      wordBreak: "normal",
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
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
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

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchQuery.trim();
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getAllUsers = useCallback(async (targetPage = 1, searchTerm = "") => {
    setLoading(true);
    try {
      const response = await getUsers({
        page: targetPage,
        limit: PAGE_SIZE,
        ...(searchTerm ? { search: searchTerm } : {}),
      });
      if (!response?.data) return;

      if (Array.isArray(response.data)) {
        setUsers(response.data);
        setPage(1);
        setTotalPages(1);
        setTotalCount(response.data.length);
      } else if (Array.isArray(response.data.users)) {
        setUsers(response.data.users);
        setPage(response.data.pagination?.page || targetPage);
        setTotalPages(response.data.pagination?.totalPages || 1);
        setTotalCount(
          response.data.pagination?.total ?? response.data.users.length,
        );
      }
      setError("");
    } catch (err) {
      setError(err?.response?.data?.message || "Failed to fetch users.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    getAllUsers(page, debouncedSearch);
  }, [getAllUsers, page, debouncedSearch]);

  const visibleUsers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const queryDigits = normalizePhoneDigits(query);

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
            queryDigits.length >= 3 &&
            phoneMatchesQuery(user.phone || "", queryDigits);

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
        const count = res?.data?.deletedCount ?? totalCount;
        setUsers([]);
        setTotalCount(0);
        setTotalPages(1);
        setPage(1);
        setToastMessage(
          `Deleted ${count} ${count === 1 ? "user" : "users"} successfully.`,
        );
      } else if (deleteTarget.type === "single") {
        const targetId = deleteTarget.user._id;
        const targetName = deleteTarget.user.name || "User";
        await deleteUser(targetId);
        const remaining = users.filter((item) => item._id !== targetId);
        setUsers(remaining);
        setTotalCount((prev) => Math.max(0, prev - 1));
        setToastMessage(`${targetName} deleted successfully.`);
        if (remaining.length === 0 && page > 1) {
          setPage((prev) => prev - 1);
        } else {
          getAllUsers(page, debouncedSearch);
        }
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
        onClick={() => {
          setSearchQuery("");
          setDebouncedSearch("");
          setPage(1);
        }}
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
        width: { xs: "98%", md: "90%" },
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
              <TableCell>Added At</TableCell>
              <TableCell sx={{ width: { xs: "58px", sm: "auto" } }}>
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
                  <TableCell>{user.name}</TableCell>
                  <TableCell>{user.username}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.phone}</TableCell>
                  <TableCell>{formatAddedAt(user.createdAt)}</TableCell>
                  <TableCell
                    sx={{
                      whiteSpace: { xs: "normal", sm: "nowrap" },
                      width: { xs: "58px", sm: "auto" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        gap: 0.6,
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
                          px: { xs: 0.6, sm: 1.5 },
                          py: { xs: 0.3, sm: 0.5 },
                          fontSize: { xs: "10px", sm: "13px" },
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
                          px: { xs: 0.6, sm: 1.5 },
                          py: { xs: 0.3, sm: 0.5 },
                          fontSize: { xs: "10px", sm: "13px" },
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

      {totalPages > 1 && (
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            mt: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary">
            Page {page} of {totalPages} ({totalCount} total)
          </Typography>
          <Box sx={{ display: "flex", gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              disabled={loading || page <= 1}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              Previous
            </Button>
            <Button
              size="small"
              variant="outlined"
              disabled={loading || page >= totalPages}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}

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
                ? `A search filter is active (${visibleUsers.length} shown). This will permanently delete ALL ${totalCount} users from the database and cannot be undone.`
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
