import gql from 'graphql-tag';

export const ADD_EMPLOYEE = gql`
  mutation AddEmployee($data: DataInput!) {
    createData(data: $data) {
      id
      name
      email
      role
    }
  }
`;

export const GET_EMPLOYEE = gql`
  query GetEmployee($id: ID!) {
    getData(id: $id) {
      id
      name
      email
      role
      employeeId
      phoneNumber
      department
      designation
      joiningDate
      jobType
      salary
      salaryType
      reportingManagerId
      status
      address
      bloodGroup
      country
      state
      city
      profileImage
    }
  }
`;

export const UPDATE_EMPLOYEE = gql`
  mutation UpdateEmployee($id: ID!, $data: DataInput!) {
    updateData(id: $id, data: $data) {
      id
      name
      email
      role
      employeeId
      phoneNumber
      department
      designation
      joiningDate
      jobType
      salary
      salaryType
      reportingManagerId
      status
      address
      bloodGroup
      country
      state
      city
    }
  }
`;

export const GET_USER_EMPLOYEES = gql`
  query GetUserEmployees($page: Int, $limit: Int, $search: String, $role: String, $department: String) {
    getAll(page: $page, limit: $limit, search: $search, role: $role, department: $department) {
      users {
        id
        name
        email
        role
        employeeId
        phoneNumber
        department
        designation
        joiningDate
        jobType
        salary
        salaryType
        reportingManagerId
        status
        address
        bloodGroup
        country
        state
        city
      }
      totalCount
      currentPage
      totalPages
    }
  }
`;

export const UPDATE_MY_PROFILE = gql`
  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
    updateMyProfile(input: $input) {
      id
      name
      email
      role
      phoneNumber
      address
      bloodGroup
      country
      state
      city
      profileImage
      status
    }
  }
`;

export const UPLOAD_PROFILE_IMAGE = gql`
  mutation UploadProfileImage($file: Upload!) {
    uploadProfileImage(file: $file) {
      message
      profileImage
      user {
        id
        profileImage
        phoneNumber
        address
        bloodGroup
        country
        state
        city
        status
      }
    }
  }
`;

