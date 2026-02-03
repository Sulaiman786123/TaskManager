Task Manager

A fullstack application built as a fun project and following th HMCTS Developer Challenge specification. The task manager allows users to create, search, update and delete tasks and has a nice easy to use UI

This project has a backend made using ASP.NET and SQL server and this handles:
- Creating tasks,
- Retrieving all tasks or by Id/Title
- Filtering by status
- removing tasks from database.
- Error messages for when request goes wrong
- and unit tests testing each core function

The front end was built using React (typescript) and Vite
- Contains 3 pages, one for displaying tasks and filtering, and then a page for creating and amending a task
- Layout was designed to be intuitive and accessabble.

To run:
Clone project
in command prompt cd into project root
cd into backend
update database connection in appsettings.json, something like:
- "ConnectionStrings": {
  "Default": "Server=localhost;Database=HmctsTasks;Trusted_Connection=True;TrustServerCertificate=True;"
}

run dotnet ef migrations add InitialCreate
run dotnet ef database update

and then dotnet run

 backend can be checked via https://localhost:7205/swagger

 run the frontend:
 cd into frontend
 npm install
 create .env file with:
 - VITE_API_BASE=https://localhost:7205
 npm run dev
 Will be visible on: http://localhost:5173