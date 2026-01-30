package com.bank.management.service;

import com.bank.management.model.User;
import com.bank.management.model.Account;
import com.bank.management.model.Transaction;
import com.bank.management.repository.UserRepository;
import com.bank.management.repository.AccountRepository;
import com.bank.management.repository.TransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BankService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AccountRepository accountRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    public User createUser(User user) {
        User savedUser = userRepository.save(user);
        if (user.getRole() == User.Role.CUSTOMER) {
            Account account = new Account();
            account.setUser(savedUser);
            account.setBalance(0.0);
            account.setAccountNumber(UUID.randomUUID().toString().substring(0, 8));
            accountRepository.save(account);
        }
        return savedUser;
    }

    public Account getAccountByUser(User user) {
        return accountRepository.findByUser(user).orElseThrow(() -> new RuntimeException("Account not found"));
    }

    public Transaction requestTransaction(Long accountId, Double amount, Transaction.TransactionType type) {
        Account account = accountRepository.findById(accountId).orElseThrow(() -> new RuntimeException("Account not found"));
        
        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setAmount(amount);
        transaction.setType(type);
        transaction.setStatus(Transaction.TransactionStatus.PENDING);
        transaction.setTimestamp(LocalDateTime.now());
        
        return transactionRepository.save(transaction);
    }

    public List<Transaction> getPendingTransactions() {
        return transactionRepository.findByStatus(Transaction.TransactionStatus.PENDING);
    }

    @Transactional
    public Transaction approveTransaction(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() -> new RuntimeException("Transaction not found"));
        
        if (transaction.getStatus() != Transaction.TransactionStatus.PENDING) {
            throw new RuntimeException("Transaction already processed");
        }

        Account account = transaction.getAccount();
        if (transaction.getType() == Transaction.TransactionType.CREDIT) {
            account.setBalance(account.getBalance() + transaction.getAmount());
        } else {
            if (account.getBalance() < transaction.getAmount()) {
                throw new RuntimeException("Insufficient balance");
            }
            account.setBalance(account.getBalance() - transaction.getAmount());
        }

        accountRepository.save(account);
        transaction.setStatus(Transaction.TransactionStatus.APPROVED);
        return transactionRepository.save(transaction);
    }

    @Transactional
    public Transaction rejectTransaction(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId).orElseThrow(() -> new RuntimeException("Transaction not found"));
        transaction.setStatus(Transaction.TransactionStatus.REJECTED);
        return transactionRepository.save(transaction);
    }

    @Transactional
    public void managerCredit(String accountNumber, Double amount) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new RuntimeException("Account not found"));
        account.setBalance(account.getBalance() + amount);
        accountRepository.save(account);

        Transaction transaction = new Transaction();
        transaction.setAccount(account);
        transaction.setAmount(amount);
        transaction.setType(Transaction.TransactionType.CREDIT);
        transaction.setStatus(Transaction.TransactionStatus.APPROVED);
        transaction.setTimestamp(LocalDateTime.now());
        transactionRepository.save(transaction);
    }

    @Transactional
    public void transferMoney(String fromAccountNumber, String toAccountNumber, Double amount) {
        Account fromAccount = accountRepository.findByAccountNumber(fromAccountNumber)
                .orElseThrow(() -> new RuntimeException("Source account not found"));
        Account toAccount = accountRepository.findByAccountNumber(toAccountNumber)
                .orElseThrow(() -> new RuntimeException("Destination account not found"));

        if (fromAccount.getBalance() < amount) {
            throw new RuntimeException("Insufficient balance");
        }

        fromAccount.setBalance(fromAccount.getBalance() - amount);
        accountRepository.save(fromAccount);

        toAccount.setBalance(toAccount.getBalance() + amount);
        accountRepository.save(toAccount);

        Transaction tx = new Transaction();
        tx.setAccount(fromAccount);
        tx.setAmount(amount);
        tx.setType(Transaction.TransactionType.TRANSFER);
        tx.setTargetAccountNumber(toAccountNumber);
        tx.setStatus(Transaction.TransactionStatus.APPROVED);
        tx.setTimestamp(LocalDateTime.now());
        transactionRepository.save(tx);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public List<Account> getAllAccounts() {
        return accountRepository.findAll();
    }

    public List<Transaction> getTransactionsByUser(String username) {
        User user = userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
        Account account = accountRepository.findByUser(user).orElseThrow(() -> new RuntimeException("Account not found"));
        return transactionRepository.findByAccountOrderByTimestampDesc(account);
    }

    @Transactional
    public void ensureAccountsForAllCustomers() {
        List<User> customers = userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.CUSTOMER)
                .toList();
        for (User u : customers) {
            if (accountRepository.findByUser(u).isEmpty()) {
                Account account = new Account();
                account.setUser(u);
                account.setBalance(0.0);
                account.setAccountNumber(UUID.randomUUID().toString().substring(0, 8));
                accountRepository.save(account);
            }
        }
    }
}
