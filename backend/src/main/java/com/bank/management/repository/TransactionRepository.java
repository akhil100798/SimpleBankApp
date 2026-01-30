package com.bank.management.repository;

import com.bank.management.model.Account;
import com.bank.management.model.Transaction;
import com.bank.management.model.Transaction.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByStatus(TransactionStatus status);
    List<Transaction> findByAccountOrderByTimestampDesc(Account account);
    List<Transaction> findByAccountId(Long accountId);
}
