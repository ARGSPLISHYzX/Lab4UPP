import 'package:flutter/material.dart';

class SmsCodeScreen extends StatefulWidget {
  const SmsCodeScreen({super.key});

  @override
  State<SmsCodeScreen> createState() => _SmsCodeScreenState();
}

class _SmsCodeScreenState extends State<SmsCodeScreen> {
  final _codeController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Введите код из SMS'),
        backgroundColor: Theme.of(context).primaryColor,
        foregroundColor: Colors.white,
      ),
      body: Padding(
        padding: const EdgeInsets.all(16.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text(
              'Мы отправили 6-значный код на ваш телефон',
              textAlign: TextAlign.center,
              style: TextStyle(fontSize: 16),
            ),
            const SizedBox(height: 24),
            // 6-digit code field
            TextField(
              controller: _codeController,
              keyboardType: TextInputType.number,
              maxLength: 6,
              textAlign: TextAlign.center,
              style: const TextStyle(fontSize: 24),
              decoration: const InputDecoration(
                hintText: '000000',
                border: OutlineInputBorder(),
                counterText: '',
              ),
              onChanged: (value) {
                if (value.length == 6) {
                  // Auto-submit when 6 digits are entered
                  _confirmCode(context);
                }
              },
            ),
            const SizedBox(height: 24),
            // Confirm button
            ElevatedButton(
              onPressed: () => _confirmCode(context),
              style: ElevatedButton.styleFrom(
                backgroundColor: Colors.red, // Primary color as per theme
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(horizontal: 32, vertical: 16),
              ),
              child: const Text('Подтвердить'),
            ),
          ],
        ),
      ),
    );
  }

  void _confirmCode(BuildContext context) {
    final code = _codeController.text;
    if (code.length == 6) {
      // Handle SMS code confirmation here
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('SMS code $code submitted')),
      );
    } else {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Please enter a 6-digit code')),
      );
    }
  }

  @override
  void dispose() {
    _codeController.dispose();
    super.dispose();
  }
}