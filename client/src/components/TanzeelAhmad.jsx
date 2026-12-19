import { Box, Typography, styled } from "@mui/material";
import LinkedinProfile from "../Assets/Images/Linkedin Profile.png";

const Header = styled(Box)(({ theme }) => ({
  margin: "48px auto",
  padding: "0 24px",
  maxWidth: "1040px",
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  "& > div": {
    marginTop: "32px",
    width: "100%",
  },
  [theme.breakpoints.down("sm")]: {
    margin: "24px auto",
    padding: "0 16px",
    "& > div": {
      marginTop: "20px",
    },
  },
}));

const Image = styled("img")(({ theme }) => ({
  width: "clamp(320px, 50vw, 580px)",
  maxWidth: "100%",
  height: "auto",
  objectFit: "cover",
  borderRadius: "16px",
  transition: "transform 0.25s ease, box-shadow 0.25s ease",
  "&:hover": {
    transform: "scale(1.02)",
    boxShadow: "0 12px 28px rgba(15, 23, 42, 0.14)",
  },
  [theme.breakpoints.down("sm")]: {
    width: "92vw",
    maxWidth: "420px",
  },
}));

const TanzeelAhmad = () => {
  return (
    <Header>
      <Typography
        variant="h4"
        sx={{
          fontSize: { xs: "1.5rem", sm: "2.1rem", md: "2.35rem" },
          fontWeight: 600,
          textAlign: "center",
        }}
      >
        Crud Application by Tanzeel Ahmad
      </Typography>
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Image src={LinkedinProfile} alt="Linkedin Profile" />
      </Box>
    </Header>
  );
};

export default TanzeelAhmad;
