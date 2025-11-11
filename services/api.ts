import type { User, PaymentRequest, CreditPlan } from '../types';
import { generateImagesFromApi } from './geminiService';

// --- MOCK DATABASE ---
const getUsers = (): User[] => JSON.parse(localStorage.getItem('mockUsers') || '[]');
const setUsers = (users: User[]) => localStorage.setItem('mockUsers', JSON.stringify(users));

const getPaymentRequests = (): PaymentRequest[] => JSON.parse(localStorage.getItem('mockPaymentRequests') || '[]');
const setPaymentRequests = (requests: PaymentRequest[]) => localStorage.setItem('mockPaymentRequests', JSON.stringify(requests));

// --- CONSTANTS ---
const ADMIN_EMAIL = 'modsstore66@gmail.com';
const ADMIN_PASSWORD = '@Sona269';

export const creditPlans: CreditPlan[] = [
    { credits: 150, price: 199, name: "Starter Pack" },
    { credits: 250, price: 299, name: "Creator Pack" },
    { credits: 300, price: 499, name: "Pro Pack" },
];

// --- MOCK API SERVICE ---
export const api = {
  async register(name: string, email: string, password: string): Promise<{ user: User; token: string }> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        let users = getUsers();
        if (users.some(u => u.email === email)) {
          return reject(new Error("User with this email already exists."));
        }
        const newUser: User = {
          id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
          name,
          email,
          credits: 25,
          createdAt: new Date().toISOString(),
          role: 'user',
        };
        users.push(newUser);
        setUsers(users);

        const token = `mock-jwt-token-for-${newUser.id}`;
        localStorage.setItem('authToken', token);
        localStorage.setItem('currentUserId', newUser.id.toString());
        
        resolve({ user: newUser, token });
      }, 500);
    });
  },

  async login(email: string, password: string): Promise<{ user: User; token: string }> {
     return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
            const adminUser: User = { 
                id: 0, 
                name: 'Admin', 
                email: ADMIN_EMAIL, 
                credits: 9999, 
                createdAt: new Date().toISOString(), 
                role: 'admin' 
            };
            const token = `mock-jwt-token-for-admin`;
            localStorage.setItem('authToken', token);
            localStorage.setItem('currentUserId', adminUser.id.toString());
            return resolve({ user: adminUser, token });
        }
        
        const users = getUsers();
        const user = users.find(u => u.email === email);
        if (user) {
          const token = `mock-jwt-token-for-${user.id}`;
          localStorage.setItem('authToken', token);
          localStorage.setItem('currentUserId', user.id.toString());
          resolve({ user, token });
        } else {
          reject(new Error("Invalid email or password."));
        }
      }, 500);
    });
  },

  logout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUserId');
  },

  async getProfile(): Promise<User> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const token = localStorage.getItem('authToken');
        const userIdStr = localStorage.getItem('currentUserId');
        if (token && userIdStr) {
          const userId = parseInt(userIdStr, 10);
          if (userId === 0) {
            return resolve({ id: 0, name: 'Admin', email: ADMIN_EMAIL, credits: 9999, createdAt: new Date().toISOString(), role: 'admin' });
          }
          const users = getUsers();
          const user = users.find(u => u.id === userId);
          if (user) {
            resolve(user);
          } else {
            reject(new Error("User not found."));
          }
        } else {
          reject(new Error("Not authenticated."));
        }
      }, 200);
    });
  },
  
  async generateImage(prompt: string, numberOfImages: number): Promise<{ images: string[]; newCredits: number }> {
    const cost = 5 * numberOfImages;
    let user = await this.getProfile();

    if (user.credits < cost) {
      throw new Error("Insufficient credits.");
    }
    
    // Call the actual AI service first
    const images = await generateImagesFromApi(prompt, numberOfImages);

    // Deduct credits only on success
    user.credits -= cost;
    let users = getUsers();
    const userIndex = users.findIndex(u => u.id === user.id);
    if (userIndex !== -1) {
      users[userIndex] = user;
      setUsers(users);
    } else {
       // This case is for admin or if something went wrong, we don't persist credit change
      console.warn("Could not persist user credit change.");
    }

    return { images, newCredits: user.credits };
  },

  // --- Payment Endpoints ---
  async submitPaymentRequest(plan: string, amount: number, utrCode: string, date: string, note?: string): Promise<PaymentRequest> {
    const user = await this.getProfile();
    const requests = getPaymentRequests();
    const newRequest: PaymentRequest = {
      id: requests.length > 0 ? Math.max(...requests.map(r => r.id)) + 1 : 1,
      userId: user.id,
      userName: user.name,
      plan,
      amount,
      utrCode,
      date,
      note,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };
    requests.push(newRequest);
    setPaymentRequests(requests);
    return newRequest;
  },

  async getMyPaymentHistory(): Promise<PaymentRequest[]> {
    const user = await this.getProfile();
    const allRequests = getPaymentRequests();
    return allRequests.filter(req => req.userId === user.id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  // --- Admin Endpoints ---
  async adminGetAllUsers(): Promise<User[]> {
    return getUsers().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async adminGetAllPaymentRequests(): Promise<PaymentRequest[]> {
    return getPaymentRequests().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  async adminUpdateUserCredits(userId: number, newCredits: number): Promise<User> {
    let users = getUsers();
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) throw new Error("User not found");
    
    users[userIndex].credits = newCredits;
    setUsers(users);
    return users[userIndex];
  },

  async adminApprovePayment(requestId: number): Promise<{ request: PaymentRequest, user: User }> {
    let requests = getPaymentRequests();
    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) throw new Error("Payment request not found");

    const request = requests[requestIndex];
    if (request.status !== 'pending') throw new Error("Request already processed");
    
    const plan = creditPlans.find(p => p.name === request.plan);
    if (!plan) throw new Error("Credit plan not found");

    let users = getUsers();
    const userIndex = users.findIndex(u => u.id === request.userId);
    if (userIndex === -1) {
        request.status = 'rejected';
        requests[requestIndex] = request;
        setPaymentRequests(requests);
        throw new Error("User associated with payment not found, request rejected.");
    }
    
    users[userIndex].credits += plan.credits;
    setUsers(users);

    request.status = 'approved';
    requests[requestIndex] = request;
    setPaymentRequests(requests);
    
    return { request, user: users[userIndex] };
  },

  async adminRejectPayment(requestId: number): Promise<PaymentRequest> {
    let requests = getPaymentRequests();
    const requestIndex = requests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) throw new Error("Payment request not found");
    
    requests[requestIndex].status = 'rejected';
    setPaymentRequests(requests);
    
    return requests[requestIndex];
  }
};